<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAiMessageRequest;
use App\Models\AiConversation;
use App\Models\AiMessage;
use App\Services\AiChatService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AiChatController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $conversation = null;

        if ($request->filled('conversation_id')) {
            $validated = $request->validate(['conversation_id' => ['required', 'integer']]);
            $conversation = $user->aiConversations()->findOrFail($validated['conversation_id']);
        } else {
            $conversation = $user->aiConversations()->latest()->first();
        }

        $conversations = $user->aiConversations()
            ->latest()
            ->limit(20)
            ->get(['id', 'title', 'updated_at'])
            ->map(fn (AiConversation $item): array => [
                'id' => $item->id,
                'title' => $item->title,
                'updatedAt' => $item->updated_at?->toIso8601String(),
            ]);

        $messages = $conversation
            ? $conversation->messages()
                ->orderBy('id')
                ->limit(100)
                ->get()
                ->map(fn (AiMessage $message): array => [
                    'id' => $message->id,
                    'role' => $message->role,
                    'content' => $message->content,
                    'createdAt' => $message->created_at?->toIso8601String(),
                ])
                ->all()
            : [];

        return Inertia::render('Chat/AI', [
            'conversations' => $conversations,
            'selectedConversationId' => $conversation?->id,
            'messages' => $messages,
        ]);
    }

    public function store(StoreAiMessageRequest $request, AiChatService $ai): RedirectResponse
    {
        if (! config('services.ai.api_key')) {
            return back()->withErrors(['message' => 'Chat AI belum dikonfigurasi. Hubungi administrator perpustakaan.']);
        }

        $user = $request->user();
        $data = $request->validated();
        $conversation = isset($data['conversation_id'])
            ? $user->aiConversations()->findOrFail($data['conversation_id'])
            : null;
        $history = $conversation
            ? $conversation->messages()
                ->latest('id')
                ->limit(20)
                ->get()
                ->reverse()
                ->map(fn (AiMessage $message): array => [
                    'role' => $message->role,
                    'content' => $message->content,
                ])
                ->values()
                ->all()
            : [];

        try {
            $answer = $ai->reply($user, $history, $data['message']);
        } catch (ConnectionException|RequestException $exception) {
            report($exception);

            return back()->withErrors(['message' => 'Layanan AI sedang tidak dapat dihubungi. Silakan coba lagi nanti.']);
        }

        $conversation = DB::transaction(function () use ($conversation, $user, $data, $answer): AiConversation {
            $conversation ??= $user->aiConversations()->create([
                'title' => Str::limit($data['message'], 60),
            ]);
            $conversation->messages()->create([
                'role' => 'user',
                'content' => $data['message'],
            ]);
            $conversation->messages()->create([
                'role' => 'assistant',
                'content' => $answer,
            ]);

            return $conversation;
        });

        return redirect()->route('chat-ai.index', ['conversation_id' => $conversation->id]);
    }
}
