<?php

namespace App\Http\Controllers\Admin;

use App\Events\MessageSent;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreChatMessageRequest;
use App\Models\Conversation;
use App\Models\Message;
use App\Notifications\ChatMessageNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ChatController extends Controller
{
    public function index(): Response
    {
        return $this->renderConversationList();
    }

    public function show(Conversation $conversation): Response
    {
        $conversation->messages()
            ->whereNull('read_at')
            ->where('sender_id', $conversation->user_id)
            ->update(['read_at' => now()]);

        return $this->renderConversationList($conversation);
    }

    public function store(StoreChatMessageRequest $request, Conversation $conversation): RedirectResponse
    {
        $message = DB::transaction(function () use ($conversation, $request): Message {
            $message = $conversation->messages()->create([
                'sender_id' => $request->user()->id,
                'body' => $request->validated('body'),
            ]);
            $conversation->update(['last_message_at' => $message->created_at]);

            return $message;
        });

        event(new MessageSent($message));
        $conversation->user->notify(new ChatMessageNotification(
            $request->user()->username,
            $message->body,
            '/chat-admin',
        ));

        return back();
    }

    private function renderConversationList(?Conversation $selected = null): Response
    {
        $conversations = Conversation::query()
            ->with('user:id,username,nis')
            ->withCount(['messages as unread_count' => fn ($query) => $query
                ->whereNull('read_at')
                ->whereColumn('sender_id', 'conversations.user_id')])
            ->orderByDesc('last_message_at')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Conversation $conversation): array => [
                'id' => $conversation->id,
                'username' => $conversation->user->username,
                'nis' => $conversation->user->nis,
                'unreadCount' => $conversation->unread_count,
                'lastMessageAt' => $conversation->last_message_at?->toIso8601String(),
            ]);

        $messages = $selected
            ? $selected->messages()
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
                ->all()
            : [];

        return Inertia::render('Admin/Chat/Index', [
            'conversations' => $conversations,
            'selectedConversation' => $selected ? [
                'id' => $selected->id,
                'username' => $selected->user->username,
            ] : null,
            'currentUserId' => request()->user()->id,
            'messages' => $messages,
        ]);
    }
}
