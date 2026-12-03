<?php

namespace Tests\Feature;

use App\Models\AiConversation;
use App\Models\Book;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AiChatPrivacyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.ai.api_key' => 'test-api-key',
            'services.ai.base_url' => 'https://ai.example.test/v1',
            'services.ai.model' => 'test-model',
        ]);
    }

    public function test_ai_tools_only_receive_the_authenticated_users_private_loan_data(): void
    {
        $userA = User::factory()->create(['email' => 'a@example.test', 'nis' => '111111']);
        $userB = User::factory()->create(['email' => 'b@example.test', 'nis' => '222222']);
        $bookA = Book::factory()->create(['title' => 'Buku milik A']);
        $bookB = Book::factory()->create(['title' => 'Buku milik B']);
        $this->createActiveLoan($userA, $bookA, 'PC-ACTIVE0001');
        $this->createActiveLoan($userB, $bookB, 'PC-ACTIVE0002');

        Http::fake([
            'ai.example.test/*' => Http::sequence()
                ->push([
                    'choices' => [[
                        'message' => [
                            'role' => 'assistant',
                            'content' => null,
                            'tool_calls' => [[
                                'id' => 'call_active_loans',
                                'type' => 'function',
                                'function' => ['name' => 'get_my_active_loans', 'arguments' => '{}'],
                            ]],
                        ],
                    ]],
                ])
                ->push([
                    'choices' => [['message' => ['role' => 'assistant', 'content' => 'Anda sedang meminjam Buku milik A.']]],
                ]),
        ]);

        $this->actingAs($userA)
            ->post('/chat-ai', ['message' => 'Buku apa yang sedang saya pinjam?'])
            ->assertRedirect();

        $this->assertDatabaseHas('ai_messages', [
            'role' => 'assistant',
            'content' => 'Anda sedang meminjam Buku milik A.',
        ]);
        $this->assertSame(2, $userA->aiConversations()->firstOrFail()->messages()->count());
        $this->assertDatabaseMissing('ai_messages', ['content' => 'Buku milik B']);

        Http::assertSent(function (Request $request): bool {
            $data = $request->data();
            $toolMessage = collect($data['messages'])->firstWhere('role', 'tool');

            if ($toolMessage === null) {
                return false;
            }

            $result = json_decode($toolMessage['content'], true);
            $toolDefinitions = $data['tools'];
            $serialized = json_encode($result, JSON_THROW_ON_ERROR);
            $toolNames = array_map(fn (array $tool): string => $tool['function']['name'], $toolDefinitions);

            return count($result) === 1
                && $result[0]['title'] === 'Buku milik A'
                && ! str_contains($serialized, 'Buku milik B')
                && ! str_contains($serialized, 'a@example.test')
                && ! str_contains($serialized, '111111')
                && ! in_array('user_id', array_keys($toolDefinitions[0]['function']['parameters']['properties'] ?? []), true)
                && in_array('get_my_active_loans', $toolNames, true);
        });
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
            ->post('/chat-ai', ['message' => 'Apa aturan peminjaman?'])
            ->assertRedirect('/chat-ai')
            ->assertSessionHasErrors('message');

        $this->assertDatabaseCount('ai_conversations', 0);
        $this->assertDatabaseCount('ai_messages', 0);
    }

    private function createActiveLoan(User $user, Book $book, string $code): Loan
    {
        return $user->loans()->create([
            'code' => $code,
            'book_id' => $book->id,
            'status' => Loan::STATUS_BORROWED,
            'requested_at' => now()->subDays(2),
            'borrowed_at' => now()->subDays(1),
            'due_at' => now()->addDays(6),
        ]);
    }
}
