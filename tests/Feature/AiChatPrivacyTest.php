<?php

namespace Tests\Feature;

use App\Models\AiConversation;
use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

class AiChatPrivacyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.ai.api_key' => 'test-api-key',
            'services.ai.base_url' => 'https://generativelanguage.googleapis.com/v1beta',
            'services.ai.model' => 'gemini-test',
        ]);
    }

    public function test_ai_recommendations_use_catalog_books_without_sending_sensitive_account_data(): void
    {
        $userA = User::factory()->create(['email' => 'a@example.test', 'nis' => '111111']);
        $category = Category::factory()->create(['name' => 'Teknologi']);
        $readBook = Book::factory()->create([
            'category_id' => $category->id,
            'title' => 'Dasar Teknologi',
            'type' => 'ebook',
            'file_path' => 'ebooks/read.pdf',
        ]);
        $recommendedBook = Book::factory()->create([
            'category_id' => $category->id,
            'title' => 'Teknologi untuk Siswa',
            'author' => 'A. Penulis',
            'description' => 'Pengantar teknologi untuk pelajar.',
            'type' => 'ebook',
            'file_path' => 'ebooks/recommended.pdf',
        ]);
        $userA->readingProgress()->create([
            'book_id' => $readBook->id,
            'last_page' => 12,
            'started_at' => now()->subDay(),
            'last_read_at' => now(),
        ]);

        Http::preventStrayRequests();
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::sequence()
                ->push([
                    'candidates' => [[
                        'content' => [
                            'role' => 'model',
                            'parts' => [[
                                'functionCall' => [
                                    'name' => 'recommend_books',
                                    'args' => ['interest' => 'teknologi'],
                                ],
                            ]],
                        ],
                    ]],
                ])
                ->push([
                    'candidates' => [[
                        'content' => [
                            'role' => 'model',
                            'parts' => [['text' => 'Saya merekomendasikan Teknologi untuk Siswa.']],
                        ],
                    ]],
                ]),
        ]);

        $response = $this->actingAs($userA)
            ->postJson('/chat-ai/message', [
                'message' => 'Rekomendasikan buku teknologi. Password: rahasia, token: ABC123, email: a@example.test, NIS: 111111',
            ]);

        $response->assertOk()
            ->assertJsonPath('answer', 'Saya merekomendasikan Teknologi untuk Siswa.')
            ->assertJsonPath('books.0.title', 'Teknologi untuk Siswa')
            ->assertJsonPath('books.0.author', 'A. Penulis')
            ->assertJsonPath('books.0.category', 'Teknologi')
            ->assertJsonPath('books.0.description', 'Pengantar teknologi untuk pelajar.')
            ->assertJsonPath('books.0.detailUrl', "/buku/{$recommendedBook->id}")
            ->assertJsonPath('books.0.readUrl', "/baca/{$recommendedBook->id}");

        $conversation = $userA->aiConversations()->firstOrFail();
        $assistantMessage = $conversation->messages()->where('role', 'assistant')->firstOrFail();
        $this->assertSame($response->json('books'), $assistantMessage->metadata['books']);
        $this->assertDatabaseMissing('ai_messages', ['content' => 'Dasar Teknologi']);

        Http::assertSent(function (Request $request): bool {
            $data = $request->data();
            $functionResult = null;

            foreach ($data['contents'] as $content) {
                foreach ($content['parts'] as $part) {
                    $functionResponse = $part['functionResponse'] ?? null;
                    if (($functionResponse['name'] ?? null) === 'recommend_books') {
                        $functionResult = $functionResponse['response']['result'] ?? null;
                    }
                }
            }

            if (! is_array($functionResult)) {
                return false;
            }

            $toolDefinitions = $data['tools'][0]['functionDeclarations'];
            $toolNames = array_column($toolDefinitions, 'name');
            $serialized = json_encode($data, JSON_THROW_ON_ERROR);

            return count($functionResult) === 1
                && $functionResult[0]['title'] === 'Teknologi untuk Siswa'
                && in_array('search_books', $toolNames, true)
                && in_array('recommend_books', $toolNames, true)
                && ! in_array('get_my_reading_status', $toolNames, true)
                && ! str_contains($serialized, 'rahasia')
                && ! str_contains($serialized, 'ABC123')
                && ! str_contains($serialized, 'a@example.test')
                && ! str_contains($serialized, '111111')
                && $request->hasHeader('x-goog-api-key', 'test-api-key')
                && $request->hasHeader('Content-Type', 'application/json')
                && $request->method() === 'POST'
                && $request->url() === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent'
                && ! str_contains($request->url(), 'test-api-key');
        });
    }

    public function test_unavailable_model_returns_an_actionable_error_and_logs_safe_diagnostics(): void
    {
        $user = User::factory()->create();
        config(['services.ai.model' => 'gemini-unavailable']);

        Http::preventStrayRequests();
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'error' => ['message' => 'Model test-api-key is not available.'],
            ], 404),
        ]);
        Log::spy();

        $this->actingAs($user)
            ->postJson('/chat-ai/message', ['message' => 'Bantuan penggunaan website.'])
            ->assertStatus(502)
            ->assertJsonPath('message', 'Model Gemini yang dikonfigurasi tidak tersedia. Atur AI_MODEL ke gemini-3.5-flash-lite atau model yang aktif pada API key.');

        Log::shouldHaveReceived('error')
            ->once()
            ->withArgs(function (string $message, array $context): bool {
                $serializedContext = json_encode($context, JSON_THROW_ON_ERROR);

                return $message === 'Gemini API request failed.'
                    && $context['endpoint'] === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-unavailable:generateContent'
                    && $context['model'] === 'gemini-unavailable'
                    && $context['status'] === 404
                    && $context['provider_error'] === 'Model [REDACTED] is not available.'
                    && ! str_contains($serializedContext, 'test-api-key')
                    && ! str_contains($serializedContext, 'x-goog-api-key');
            });

        $this->assertDatabaseCount('ai_conversations', 0);
        $this->assertDatabaseCount('ai_messages', 0);
    }

    public function test_gemini_quota_exhaustion_returns_a_clear_429_without_saving_messages(): void
    {
        $user = User::factory()->create();

        Http::preventStrayRequests();
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'error' => ['message' => 'Resource exhausted'],
            ], 429),
        ]);

        $this->actingAs($user)
            ->postJson('/chat-ai/message', ['message' => 'Rekomendasikan buku.'])
            ->assertTooManyRequests()
            ->assertJsonPath('message', 'Kuota atau batas permintaan Gemini sedang tercapai. Silakan coba kembali beberapa saat lagi.');

        $this->assertDatabaseCount('ai_conversations', 0);
        $this->assertDatabaseCount('ai_messages', 0);
    }

    public function test_guest_cannot_send_a_library_assistant_message(): void
    {
        $this->postJson('/chat-ai/message', ['message' => 'Cari buku.'])
            ->assertUnauthorized();
    }

    public function test_message_over_the_length_limit_is_rejected(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/chat-ai/message', ['message' => str_repeat('a', 2001)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('message');
    }

    public function test_follow_up_uses_only_the_owners_limited_conversation_context(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $conversation = $user->aiConversations()->create(['title' => 'Tentang koleksi']);
        $conversation->messages()->create(['role' => 'user', 'content' => 'Cari buku tentang sains.']);
        $conversation->messages()->create(['role' => 'assistant', 'content' => 'Saya menemukan beberapa buku sains.']);
        $otherConversation = $otherUser->aiConversations()->create(['title' => 'Pribadi']);
        $otherConversation->messages()->create(['role' => 'user', 'content' => 'Konteks rahasia pengguna lain.']);

        Http::preventStrayRequests();
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [[
                    'content' => [
                        'role' => 'model',
                        'parts' => [['text' => 'Tentu, saya bisa menjelaskan lebih lanjut.']],
                    ],
                ]],
            ]),
        ]);

        $this->actingAs($user)
            ->postJson('/chat-ai/message', [
                'conversation_id' => $conversation->id,
                'message' => 'Jelaskan lebih lanjut.',
            ])
            ->assertOk()
            ->assertJsonPath('conversation_id', $conversation->id)
            ->assertJsonPath('answer', 'Tentu, saya bisa menjelaskan lebih lanjut.');

        Http::assertSent(function (Request $request): bool {
            $contents = $request->data()['contents'];
            $serialized = json_encode($contents, JSON_THROW_ON_ERROR);

            return count($contents) === 3
                && $contents[0]['role'] === 'user'
                && $contents[0]['parts'][0]['text'] === 'Cari buku tentang sains.'
                && $contents[1]['role'] === 'model'
                && $contents[1]['parts'][0]['text'] === 'Saya menemukan beberapa buku sains.'
                && $contents[2]['role'] === 'user'
                && $contents[2]['parts'][0]['text'] === 'Jelaskan lebih lanjut.'
                && ! str_contains($serialized, 'Konteks rahasia pengguna lain.')
                && $request->data()['toolConfig']['functionCallingConfig']['mode'] === 'ANY';
        });
    }

    public function test_user_cannot_post_to_another_users_ai_conversation(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $conversation = $owner->aiConversations()->create(['title' => 'Percakapan pribadi']);

        Http::preventStrayRequests();

        $this->actingAs($otherUser)
            ->postJson('/chat-ai/message', [
                'conversation_id' => $conversation->id,
                'message' => 'Lanjutkan percakapan.',
            ])
            ->assertNotFound();

        $this->assertDatabaseCount('ai_messages', 0);
    }

    public function test_users_cannot_open_another_users_ai_conversation(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $conversation = AiConversation::create(['user_id' => $owner->id, 'title' => 'Percakapan pribadi']);

        $this->actingAs($otherUser)
            ->get("/chat-ai?conversation_id={$conversation->id}")
            ->assertNotFound();
    }

    public function test_missing_provider_configuration_returns_a_clear_error_without_saving_messages(): void
    {
        config(['services.ai.api_key' => null]);
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from('/chat-ai')
            ->post('/chat-ai', ['message' => 'Rekomendasikan ebook untuk saya.'])
            ->assertRedirect('/chat-ai')
            ->assertSessionHasErrors('message');

        $this->assertDatabaseCount('ai_conversations', 0);
        $this->assertDatabaseCount('ai_messages', 0);
    }
}
