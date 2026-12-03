<?php

namespace Tests\Feature;

use App\Events\MessageSent;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use App\Notifications\ChatMessageNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class ChatMessagingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'broadcasting.default' => 'reverb',
            'broadcasting.connections.reverb.key' => 'test-key',
            'broadcasting.connections.reverb.secret' => 'test-secret',
            'broadcasting.connections.reverb.app_id' => 'test-app',
            'broadcasting.connections.reverb.options' => [
                'host' => 'localhost',
                'port' => 8080,
                'scheme' => 'http',
                'useTLS' => false,
            ],
        ]);
    }

    public function test_user_can_send_plain_text_messages_and_the_message_is_broadcast(): void
    {
        Event::fake([MessageSent::class]);
        $user = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);
        $body = '<script>alert("text only")</script>';

        $this->actingAs($user)
            ->post('/chat-admin', ['body' => $body])
            ->assertRedirect();

        $conversation = Conversation::query()->where('user_id', $user->id)->firstOrFail();
        $message = $conversation->messages()->firstOrFail();
        $this->assertSame($body, $message->body);
        Event::assertDispatched(MessageSent::class, fn (MessageSent $event): bool => $event->message->is($message));
        $this->assertSame(1, $admin->notifications()->where('type', ChatMessageNotification::class)->count());
    }

    public function test_admin_reply_creates_a_database_notification_for_the_member(): void
    {
        Event::fake([MessageSent::class]);
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $conversation = Conversation::create(['user_id' => $user->id]);

        $this->actingAs($admin)
            ->post("/admin/chat/{$conversation->id}", ['body' => 'Kami akan membantu.'])
            ->assertRedirect();

        $notification = $user->notifications()->firstOrFail();
        $this->assertSame(ChatMessageNotification::class, $notification->type);
        $this->assertSame('/chat-admin', $notification->data['url']);
    }

    public function test_admin_sees_unread_messages_and_opening_the_conversation_marks_them_read(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $conversation = Conversation::create(['user_id' => $user->id]);
        Message::create([
            'conversation_id' => $conversation->id,
            'sender_id' => $user->id,
            'body' => 'Mohon bantuan.',
        ]);

        $this->actingAs($admin)
            ->get('/admin/chat')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Chat/Index')
                ->where('conversations.data.0.unreadCount', 1));

        $this->get("/admin/chat/{$conversation->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('selectedConversation.id', $conversation->id)
                ->where('messages.0.body', 'Mohon bantuan.'));

        $this->assertNotNull($conversation->messages()->firstOrFail()->fresh()->read_at);
    }

    public function test_conversation_channel_is_private_to_the_user_and_administrators(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);
        $conversation = Conversation::create(['user_id' => $owner->id]);
        $channel = "private-conversations.{$conversation->id}";
        $authData = ['socket_id' => '123.456', 'channel_name' => $channel];

        $this->actingAs($owner)->post('/broadcasting/auth', $authData)->assertOk();
        $this->actingAs($admin)->post('/broadcasting/auth', $authData)->assertOk();
        $this->actingAs($otherUser)->post('/broadcasting/auth', $authData)->assertForbidden();
    }

    public function test_guest_cannot_open_admin_chat(): void
    {
        $this->get('/chat-admin')->assertRedirect('/login');
    }
}
