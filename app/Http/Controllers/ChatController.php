<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Http\Requests\StoreChatMessageRequest;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use App\Notifications\ChatMessageNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ChatController extends Controller
{
    public function index(): Response
    {
        $user = request()->user();
        $conversation = Conversation::query()->createOrFirst(['user_id' => $user->id]);

        $conversation->messages()
            ->whereNull('read_at')
            ->where('sender_id', '!=', $user->id)
            ->update(['read_at' => now()]);

        return Inertia::render('Chat/Admin', [
            'conversationId' => $conversation->id,
            'currentUserId' => $user->id,
            'messages' => $this->messages($conversation),
        ]);
    }

    public function store(StoreChatMessageRequest $request): RedirectResponse
    {
        $user = $request->user();
        $conversation = Conversation::query()->createOrFirst(['user_id' => $user->id]);
        $message = DB::transaction(function () use ($conversation, $user, $request): Message {
            $message = $conversation->messages()->create([
                'sender_id' => $user->id,
                'body' => $request->validated('body'),
            ]);
            $conversation->update(['last_message_at' => $message->created_at]);

            return $message;
        });

        event(new MessageSent($message));
        User::query()->where('role', 'admin')->get()->each(
            fn (User $admin) => $admin->notify(new ChatMessageNotification(
                $user->username,
                $message->body,
                "/admin/chat/{$conversation->id}",
            )),
        );

        return back();
    }

    /**
     * @return list<array{id: int, senderId: int, senderName: string, body: string, createdAt: string|null}>
     */
    private function messages(Conversation $conversation): array
    {
        return $conversation->messages()
            ->with('sender:id,username')
            ->orderBy('id')
            ->get()
            ->map(fn (Message $message): array => [
                'id' => $message->id,
                'senderId' => $message->sender_id,
                'senderName' => $message->sender->username,
                'body' => $message->body,
                'createdAt' => $message->created_at?->toIso8601String(),
            ])
            ->all();
    }
}
