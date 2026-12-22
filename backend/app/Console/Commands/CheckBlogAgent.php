<?php

namespace App\Console\Commands;

use App\Models\Blog;
use App\Services\BlogAgent\AgentException;
use App\Services\BlogAgent\GroqClient;
use App\Services\BlogAgent\SafeSourceFetcher;
use App\Services\BlogAgent\TopicSelector;
use Illuminate\Console\Command;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class CheckBlogAgent extends Command
{
    protected $signature = 'blog:check {--sources : Also fetch the sources of every unused topic}';

    protected $description = 'Explain why the blog agent is or is not producing posts (uses no generation quota)';

    public function handle(GroqClient $client, TopicSelector $topics, SafeSourceFetcher $fetcher): int
    {
        $healthy = true;
        $problem = $this->providerProblem($client);
        if ($problem) {
            $healthy = false;
            $this->error('API: '.$problem);
        } else {
            $this->info('API: key accepted, model '.config('blog_agent.model').' available');
        }

        $drafts = Blog::where('status', 'draft')->where('coming_soon', false)->where('slug', 'like', 'agent-%')->count();
        $this->line('Publishing: '.(config('blog_agent.auto_publish')
            ? 'automatic (security and operational posts still wait for review)'
            : 'drafts only, publish them in Admin > Blog posts'));
        $this->line("Drafts waiting for review: {$drafts}");

        $remaining = $topics->remaining();
        $this->line('Unused topics: '.count($remaining).' of '.count(config('blog_agent.topics')));
        if (! $remaining) {
            $healthy = false;
            $this->error('Topics: none left. Add more to config/blog_topics.php.');
        }
        if ($this->option('sources')) {
            foreach ($remaining as $topic) {
                foreach ($topic['sources'] as $url) {
                    try {
                        $fetcher->fetch($url);
                    } catch (AgentException $e) {
                        $healthy = false;
                        $this->error("Source: {$e->reason} {$url}");
                    }
                }
            }
        }

        $disk = Storage::disk('blog_research');
        $latest = collect($disk->files('reports'))->filter(fn ($path) => str_starts_with(basename($path), 'rejected-'))
            ->sortByDesc(fn ($path) => $disk->lastModified($path))->first();
        if ($latest) {
            $this->line('Last rejected draft: '.date('Y-m-d H:i', $disk->lastModified($latest)).' UTC (php artisan blog:report)');
        }

        return $healthy ? self::SUCCESS : self::FAILURE;
    }

    /** Returns an application-owned reason; never provider text, which may echo credentials. */
    private function providerProblem(GroqClient $client): ?string
    {
        try {
            $client->ready();
            $response = Http::withToken(config('blog_agent.api_key'))->acceptJson()->connectTimeout(8)->timeout(20)
                ->withOptions(['verify' => true, 'allow_redirects' => false])
                ->get(str_replace('/chat/completions', '/models', config('blog_agent.api_url')));
        } catch (AgentException $e) {
            return $e->reason;
        } catch (ConnectionException) {
            return 'api_connection_failed';
        }
        if ($response->status() === 401) {
            return 'api_key_invalid_or_revoked';
        }
        if (! $response->successful()) {
            return 'api_unavailable (HTTP '.$response->status().')';
        }

        return in_array(config('blog_agent.model'), array_column($response->json('data') ?? [], 'id'), true) ? null : 'api_model_unavailable';
    }
}
