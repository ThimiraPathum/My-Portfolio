<?php

namespace Tests\Feature;

use App\Models\Blog;
use App\Services\BlogAgent\AgentException;
use App\Services\BlogAgent\BlogAgent;
use App\Services\BlogAgent\EvidenceCatalog;
use App\Services\BlogAgent\GroqClient;
use App\Services\BlogAgent\Prompts;
use App\Services\BlogAgent\PublicDns;
use App\Services\BlogAgent\SourceTransport;
use App\Services\BlogAgent\TopicSelector;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Sleep;
use Tests\Support\BlogAgentFixtures as F;
use Tests\TestCase;

/** Regressions for scheduled runs that silently produced nothing. */
class BlogAgentReliabilityTest extends TestCase
{
    use RefreshDatabase;

    private array $fixture;

    protected function setUp(): void
    {
        parent::setUp();
        config(['blog_agent.api_key' => 'gsk_TEST_NOT_A_REAL_KEY', 'blog_agent.api_url' => 'https://api.groq.com/openai/v1/chat/completions',
            'blog_agent.model' => 'openai/gpt-oss-120b', 'blog_agent.auto_publish' => false, 'blog_agent.retry_delay' => 0,
            'blog_agent.request_token_budget' => 7500, 'blog_agent.max_tokens' => 3000, 'blog_agent.lock_store' => 'array']);
        Http::preventStrayRequests();
        Sleep::fake();
        Storage::fake('blog_research');
        $this->fixture = F::example();
        $sources = $this->fixture['sources'];
        $this->mock(PublicDns::class, fn ($m) => $m->shouldReceive('pin')->andReturn('93.184.216.34'));
        $this->mock(SourceTransport::class, fn ($m) => $m->shouldReceive('get')->andReturnUsing(function ($url) use ($sources) {
            $source = collect($sources)->firstWhere('url', $url) ?? throw new AgentException('source_redirect_blocked');

            return ['type' => 'text/plain', 'body' => $source['text']];
        }));
    }

    private function catalogue(int $broken, bool $working = true): void
    {
        $names = ['Alpha gardens', 'Bravo rivers', 'Charlie mountains', 'Delta islands'];
        $topics = array_map(fn ($name) => ['title' => $name, 'category' => 'ai_ml', 'keywords' => [$name],
            'sources' => ['https://react.dev/moved-a', 'https://react.dev/moved-b']], array_slice($names, 0, $broken));
        if ($working) {
            $topics[] = ['title' => $this->fixture['topic']['title'], 'category' => 'ai_ml', 'keywords' => ['x'], 'sources' => array_column($this->fixture['sources'], 'url')];
        }
        config(['blog_agent.topics' => $topics]);
    }

    public function test_scheduled_run_moves_past_topics_with_broken_sources(): void
    {
        $this->catalogue(2);
        Http::fake(['api.groq.com/*' => Http::sequence()->push(F::response(F::plan()))
            ->push(F::response($this->fixture['draft']))->push(F::response(F::review()))]);
        $result = app(BlogAgent::class)->run(null, [], false, false);
        $this->assertSame('draft', $result['status']);
        $this->assertDatabaseCount('blogs', 1);
        foreach ($result['skipped'] as $reason) {
            $this->assertStringStartsWith('research_insufficient_sources', $reason);
        }
    }

    public function test_topic_attempts_are_bounded_and_report_the_real_reason(): void
    {
        config(['blog_agent.max_topics' => 3]);
        $this->catalogue(2, false);
        try {
            app(BlogAgent::class)->run(null, [], false, false);
            $this->fail('Broken sources accepted');
        } catch (AgentException $e) {
            $this->assertSame('research_insufficient_sources:source_redirect_blocked', $e->reason);
        }
        Http::assertNothingSent();
    }

    public function test_revoked_key_stops_immediately_instead_of_trying_more_topics(): void
    {
        config(['blog_agent.topics' => array_map(fn ($name) => ['title' => $name, 'category' => 'ai_ml', 'keywords' => ['x'],
            'sources' => array_column($this->fixture['sources'], 'url')], ['Alpha gardens', 'Bravo rivers', 'Charlie mountains'])]);
        Http::fake(['api.groq.com/*' => Http::response([], 401)]);
        try {
            app(BlogAgent::class)->run(null, [], false, false);
            $this->fail('Revoked key accepted');
        } catch (AgentException $e) {
            $this->assertSame('api_key_invalid_or_revoked', $e->reason);
        }
        Http::assertSentCount(1);
    }

    public function test_requested_topic_is_never_replaced_by_another(): void
    {
        $this->catalogue(0);
        $this->expectExceptionMessage('research_insufficient_sources:source_redirect_blocked');
        app(BlogAgent::class)->run('Alpha gardens', ['https://react.dev/moved-a', 'https://react.dev/moved-b'], false, false);
    }

    public function test_requested_article_length_fits_its_own_review_and_revision(): void
    {
        $prose = fn (int $words) => trim(implode(' ', array_map(fn ($i) => ['validation', 'estimate', 'the', 'model', 'training', 'folds', 'because', 'pipeline'][$i % 8], range(1, $words))));
        $sources = array_map(fn ($source) => ['text' => mb_substr($prose(700), 0, 3000)] + $source + ['document_sha256' => $source['sha256'], 'excerpt_offset' => 5], $this->fixture['sources']);
        $passages = array_values((new EvidenceCatalog)->build($sources));
        // The upper end of the 550-850 words requested by the AI/ML prompt.
        $draft = ['title' => 'A title', 'excerpt' => $prose(35), 'blocks' => array_map(fn ($i) => ['heading' => 'Section '.$i, 'kind' => 'fact',
            'text' => $prose(106), 'evidence' => [$passages[$i % count($passages)], $passages[($i + 1) % count($passages)]]], range(0, 7))];
        $context = ['topic' => config('blog_agent.topics')[3], 'sources' => $sources, 'plan' => F::plan()];
        $sent = [];
        Http::fake(function ($request) use (&$sent) {
            $sent[] = $request->data();

            return Http::response([], 400);
        });
        foreach (['review' => ['draft' => $draft], 'draft' => ['previous_draft' => $draft, 'revision_feedback' => ['review_depth'], 'editorial_feedback' => [$prose(60)]]] as $stage => $extra) {
            try {
                app(GroqClient::class)->json($stage, (new Prompts)->for($stage, 'ai_ml'), $context + $extra);
            } catch (AgentException $e) {
                $this->assertSame('api_request_rejected', $e->reason);
            }
        }
        $this->assertCount(2, $sent);
        $this->assertSame(1500, $sent[0]['max_completion_tokens']);
        $this->assertGreaterThanOrEqual(1800, $sent[1]['max_completion_tokens']);
        $this->assertStringNotContainsString('sha256', $sent[0]['messages'][1]['content']);
        $this->assertStringNotContainsString('keywords', $sent[0]['messages'][1]['content']);
    }

    public function test_catalogue_entries_are_approved_distinct_and_have_two_sources(): void
    {
        $topics = config('blog_agent.topics');
        $selector = app(TopicSelector::class);
        foreach ($topics as $topic) {
            $this->assertGreaterThanOrEqual(2, count(array_unique($topic['sources'])), $topic['title']);
            foreach ($topic['sources'] as $url) {
                $this->assertContains(parse_url($url, PHP_URL_HOST), config('blog_agent.source_hosts'), $url);
            }
            $this->assertFalse($selector->duplicate($topic['title']), 'Too similar to an earlier entry: '.$topic['title']);
            Blog::create(['title' => $topic['title'], 'content' => 'Used', 'status' => 'draft']);
        }
        $this->assertSame([], $selector->remaining());
    }

    public function test_manual_topic_uses_the_most_specific_catalogue_sources(): void
    {
        $topic = app(TopicSelector::class)->select('Docker Compose service discovery');
        $this->assertStringContainsString('/compose/how-tos/networking/', $topic['sources'][0]);
    }

    public function test_check_command_names_the_problem_without_leaking_provider_text(): void
    {
        Blog::create(['title' => 'Waiting', 'slug' => 'agent-abc', 'content' => 'Body', 'status' => 'draft']);
        Http::fake(['api.groq.com/openai/v1/models' => Http::sequence()
            ->push(['error' => ['message' => 'bad gsk_TEST_NOT_A_REAL_KEY']], 401)
            ->push(['data' => [['id' => 'another-model']]])
            ->push(['data' => [['id' => 'openai/gpt-oss-120b']]])]);
        $this->artisan('blog:check')->expectsOutput('API: api_key_invalid_or_revoked')
            ->expectsOutput('Drafts waiting for review: 1')->doesntExpectOutputToContain('gsk_TEST')->assertFailed();
        $this->artisan('blog:check')->expectsOutput('API: api_model_unavailable')->assertFailed();
        $this->artisan('blog:check')->assertSuccessful();
    }
}
