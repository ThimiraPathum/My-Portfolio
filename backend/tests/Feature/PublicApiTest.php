<?php

namespace Tests\Feature;

use App\Models\Blog;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PublicApiTest extends TestCase
{
    use RefreshDatabase;

    private array $message = ['name' => 'Visitor', 'email' => 'visitor@example.test', 'message' => 'Hello'];

    public function test_contact_form_works_without_a_subject_and_is_rate_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/messages', $this->message)->assertCreated();
        }
        $this->postJson('/api/messages', $this->message)->assertTooManyRequests();
        $this->assertDatabaseCount('messages', 5);
        $this->assertDatabaseHas('messages', ['subject' => 'Portfolio Contact']);
        // Another visitor is unaffected.
        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.9'])->postJson('/api/messages', $this->message)->assertCreated();
    }

    public function test_using_the_contact_form_does_not_use_up_login_attempts(): void
    {
        for ($i = 0; $i < 6; $i++) {
            $this->postJson('/api/messages', $this->message);
        }
        $this->postJson('/api/auth/login', ['email' => 'nobody@example.test', 'password' => 'wrong'])->assertUnauthorized();
    }

    public function test_comments_are_rate_limited(): void
    {
        $blog = Blog::create(['title' => 'Post', 'slug' => 'post', 'status' => 'published', 'content' => 'Text']);
        $comment = ['name' => 'Reader', 'email' => 'reader@example.test', 'body' => 'Hello'];
        for ($i = 0; $i < 5; $i++) {
            $this->postJson("/api/blogs/{$blog->id}/comments", $comment)->assertCreated();
        }
        $this->postJson("/api/blogs/{$blog->id}/comments", $comment)->assertTooManyRequests();
    }

    public function test_very_long_messages_are_refused(): void
    {
        $this->postJson('/api/messages', ['message' => str_repeat('a', 5001)] + $this->message)->assertJsonValidationErrors('message');
    }

    public function test_unknown_and_protected_addresses_answer_in_json_even_from_a_browser(): void
    {
        $this->get('/api/does-not-exist')->assertNotFound()->assertHeader('content-type', 'application/json');
        $this->get('/api/messages')->assertUnauthorized()->assertHeader('content-type', 'application/json');
        $this->get('/anything')->assertNotFound();
    }

    public function test_forgot_password_does_not_reveal_who_has_an_account(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'admin+site@example.test']);
        $known = $this->postJson('/api/auth/forgot-password', ['email' => $user->email])->assertOk();
        $unknown = $this->postJson('/api/auth/forgot-password', ['email' => 'nobody@example.test'])->assertOk();
        $this->assertSame($known->json(), $unknown->json());
        Notification::assertSentTo($user, ResetPassword::class, function ($notification) use ($user) {
            return str_ends_with($notification->toMail($user)->actionUrl, '&email=admin%2Bsite%40example.test');
        });
    }

    public function test_forgot_password_is_honest_when_the_server_cannot_send_email(): void
    {
        config(['mail.default' => 'log']);
        $this->app['env'] = 'production';
        $this->postJson('/api/auth/forgot-password', ['email' => 'admin@example.test'])->assertServiceUnavailable();
    }

    public function test_settings_include_the_homepage_and_bio_text(): void
    {
        $this->getJson('/api/settings')->assertOk()->assertJsonStructure(['about_bio', 'home_status', 'home_summary', 'resume_url']);
    }
}
