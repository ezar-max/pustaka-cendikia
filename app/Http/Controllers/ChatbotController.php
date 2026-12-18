<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAiMessageRequest;
use App\Models\AiConversation;
use App\Models\AiMessage;
use App\Models\User;
use App\Services\AiChatService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use UnexpectedValueException;

class ChatbotController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $conversation = null;

        if ($request->boolean('new')) {
            $conversation = null;
        } elseif ($request->filled('conversation_id')) {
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
                    'books' => $message->metadata['books'] ?? [],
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

        try {
            $result = $this->processMessage($request, $ai);
        } catch (ConnectionException|RequestException|UnexpectedValueException $exception) {
            return $this->errorResponse($exception, false);
        }

        return redirect()->route('chat-ai.index', ['conversation_id' => $result['conversation_id']]);
    }

    public function message(StoreAiMessageRequest $request, AiChatService $ai): JsonResponse
    {
        if (! config('services.ai.api_key')) {
            return response()->json([
                'message' => 'Library Assistant belum dikonfigurasi. Hubungi administrator perpustakaan.',
            ], 503);
        }

        try {
            return response()->json($this->processMessage($request, $ai));
        } catch (ConnectionException|RequestException|UnexpectedValueException $exception) {
            $response = $this->errorResponse($exception, true);

            return $response instanceof JsonResponse ? $response : response()->json(['message' => 'Layanan AI tidak tersedia.'], 503);
        }
    }

    /**
     * @return array{conversation_id: int, answer: string, books: list<array<string, mixed>>}
     */
    private function processMessage(StoreAiMessageRequest $request, AiChatService $ai): array
    {
        /** @var User $user */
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
        $reply = $ai->reply($user, $history, $data['message']);

        $conversation = DB::transaction(function () use ($conversation, $user, $data, $reply): AiConversation {
            $conversation ??= $user->aiConversations()->create([
                'title' => Str::limit($data['message'], 60),
            ]);
            $conversation->messages()->create([
                'role' => 'user',
                'content' => $data['message'],
            ]);
            $conversation->messages()->create([
                'role' => 'assistant',
                'content' => $reply['answer'],
                'metadata' => ['books' => $reply['books']],
            ]);
            $conversation->touch();

            return $conversation;
        });

        return [
            'conversation_id' => $conversation->id,
            'answer' => $reply['answer'],
            'books' => $reply['books'],
        ];
    }

    private function errorResponse(
        ConnectionException|RequestException|UnexpectedValueException $exception,
        bool $expectsJson,
    ): JsonResponse|RedirectResponse {
        $status = $exception instanceof RequestException ? $exception->response->status() : null;
        $providerError = $exception instanceof RequestException
            ? data_get($exception->response->json(), 'error.message')
            : null;
        $connectionError = $exception instanceof ConnectionException
            ? $exception->getMessage()
            : null;

        Log::error('Gemini API request failed.', [
            'endpoint' => $this->diagnosticEndpoint(),
            'model' => config('services.ai.model'),
            'status' => $status,
            'provider_error' => is_string($providerError) ? $this->safeDiagnosticText($providerError) : null,
            'connection_error' => is_string($connectionError) ? $this->safeDiagnosticText($connectionError) : null,
            'exception_class' => $exception::class,
        ]);

        $message = match (true) {
            $status === 429 => 'Kuota atau batas permintaan Gemini sedang tercapai. Silakan coba kembali beberapa saat lagi.',
            in_array($status, [401, 403], true) => 'Kunci Gemini tidak valid atau tidak memiliki akses ke API. Periksa konfigurasi GEMINI_API_KEY.',
            $status === 404 => 'Model Gemini yang dikonfigurasi tidak tersedia. Atur AI_MODEL ke gemini-3.5-flash-lite atau model yang aktif pada API key.',
            $status === 400 => 'Gemini menolak format permintaan. Periksa konfigurasi model dan lihat log server.',
            $status !== null && $status >= 500 => 'Gemini sedang mengalami gangguan. Silakan coba kembali beberapa saat lagi.',
            $exception instanceof ConnectionException && preg_match('/cURL error 60|certificate verify failed|SSL certificate/i', $connectionError ?? '') === 1 => 'Koneksi SSL ke Gemini gagal. Periksa konfigurasi sertifikat CA PHP.',
            $exception instanceof ConnectionException && preg_match('/cURL error 28|timed out|timeout/i', $connectionError ?? '') === 1 => 'Koneksi ke Gemini melewati batas waktu. Silakan coba kembali.',
            $exception instanceof ConnectionException => 'Koneksi ke Gemini gagal. Periksa jaringan server dan konfigurasi sertifikat SSL.',
            $exception instanceof UnexpectedValueException => 'Gemini mengirim respons yang tidak dapat diproses. Coba kembali atau hubungi administrator.',
            default => 'Permintaan ke Gemini gagal. Periksa detail diagnostik pada log server.',
        };
        $responseStatus = $status === 429 ? 429 : ($exception instanceof RequestException || $exception instanceof UnexpectedValueException ? 502 : 503);

        return $expectsJson
            ? response()->json(['message' => $message], $responseStatus)
            : back()->withErrors(['message' => $message]);
    }

    private function diagnosticEndpoint(): string
    {
        $parts = parse_url((string) config('services.ai.base_url'));

        if (! is_array($parts) || ! isset($parts['scheme'], $parts['host'])) {
            return '[invalid Gemini base URL]';
        }

        $port = isset($parts['port']) ? ':'.$parts['port'] : '';
        $path = rtrim((string) ($parts['path'] ?? ''), '/');

        return $parts['scheme'].'://'.$parts['host'].$port.$path.'/models/'
            .rawurlencode((string) config('services.ai.model')).':generateContent';
    }

    private function safeDiagnosticText(string $text): string
    {
        $apiKey = config('services.ai.api_key');

        if (is_string($apiKey) && $apiKey !== '') {
            $text = str_replace($apiKey, '[REDACTED]', $text);
        }

        $text = preg_replace('/\bBearer\s+\S+/i', 'Bearer [REDACTED]', $text) ?? $text;
        $text = preg_replace(
            '/\b(password|passphrase|token|api[\s_-]?key|secret|nis|e-?mail)\b\s*(?::|=|\bis\b|\badalah\b)\s*[^\r\n,;]+/iu',
            '$1: [REDACTED]',
            $text,
        ) ?? $text;
        $text = preg_replace('/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i', '[REDACTED_EMAIL]', $text) ?? $text;
        $text = preg_replace('/\bAIza[0-9A-Za-z_-]{20,}\b/', '[REDACTED_API_KEY]', $text) ?? $text;

        return Str::limit($text, 500);
    }
}
