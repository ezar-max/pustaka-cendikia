<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Http;
use UnexpectedValueException;

class AiChatService
{
    public function __construct(private readonly AiToolExecutor $tools) {}

    /**
     * @param  list<array{role: string, content: string}>  $history
     * @return array{answer: string, books: list<array<string, mixed>>}
     */
    public function reply(User $user, array $history, string $prompt): array
    {
        $contents = array_map(
            fn (array $message): array => [
                'role' => $message['role'] === 'assistant' ? 'model' : 'user',
                'parts' => [['text' => $this->redactSensitiveText($message['content'])]],
            ],
            array_slice($history, -20),
        );
        $contents[] = [
            'role' => 'user',
            'parts' => [['text' => $this->redactSensitiveText($prompt)]],
        ];
        $requiredFunction = $this->requiredFunction($history, $prompt);

        $systemInstruction = 'Anda adalah Library Assistant, asisten perpustakaan digital Pustaka Cendikia di SMK Negeri 1 Gunung Putri. '
            .'Jawab selalu dalam Bahasa Indonesia dengan bahasa yang ramah dan ringkas. '
            .'Gunakan fungsi pencarian untuk setiap klaim tentang koleksi buku; jangan pernah mengarang judul, penulis, kategori, deskripsi, atau ketersediaan buku. '
            .'Untuk rekomendasi, gunakan fungsi rekomendasi berdasarkan minat pengguna dan hanya sebutkan buku yang dikembalikan fungsi. '
            .'Jangan meminta atau mengungkapkan password, token, email, NIS, atau data sensitif lainnya. '
            .'Jika fungsi tidak menemukan data, sampaikan dengan jujur. Untuk bantuan yang memerlukan petugas, arahkan pengguna ke Chat Admin.';

        $response = $this->requestModel($contents, $systemInstruction, $requiredFunction);
        $bookSuggestions = [];

        for ($round = 0; $round < 2; $round++) {
            $candidateContent = data_get($response, 'candidates.0.content');
            $parts = data_get($candidateContent, 'parts');

            if (! is_array($candidateContent) || ! is_array($parts)) {
                throw new UnexpectedValueException('Respons layanan AI tidak memiliki konten yang valid.');
            }

            $functionCalls = array_values(array_filter(
                $parts,
                static fn (mixed $part): bool => is_array($part) && is_array($part['functionCall'] ?? null),
            ));

            if ($functionCalls === []) {
                return [
                    'answer' => $this->answerFromParts($parts)
                        ?? 'Maaf, saya belum dapat menyusun jawaban. Silakan coba lagi.',
                    'books' => array_values($bookSuggestions),
                ];
            }

            $contents[] = $candidateContent;
            $functionResponseParts = [];

            foreach ($functionCalls as $part) {
                $functionCall = $part['functionCall'];
                $name = $functionCall['name'] ?? null;
                $arguments = $functionCall['args'] ?? [];

                if (! is_string($name) || ! is_array($arguments)) {
                    throw new UnexpectedValueException('Respons layanan AI berisi panggilan fungsi yang tidak valid.');
                }

                $result = $this->tools->execute($user, $name, $arguments);

                if (in_array($name, ['search_books', 'recommend_books'], true)) {
                    foreach ($result as $book) {
                        if (is_array($book) && is_int($book['id'] ?? null)) {
                            $bookSuggestions[$book['id']] = $book;
                        }
                    }
                }

                $functionResponseParts[] = [
                    'functionResponse' => [
                        'name' => $name,
                        'response' => ['result' => $result],
                    ],
                ];
            }

            $contents[] = [
                'role' => 'user',
                'parts' => $functionResponseParts,
            ];
            $response = $this->requestModel($contents, $systemInstruction, null);
        }

        $parts = data_get($response, 'candidates.0.content.parts');

        return [
            'answer' => is_array($parts)
                ? ($this->answerFromParts($parts) ?? 'Maaf, saya belum dapat menyusun jawaban dari data yang tersedia. Silakan coba lagi.')
                : 'Maaf, saya belum dapat menyusun jawaban dari data yang tersedia. Silakan coba lagi.',
            'books' => array_values($bookSuggestions),
        ];
    }

    /**
     * @param  list<array<string, mixed>>  $contents
     * @return array<string, mixed>
     */
    private function requestModel(array $contents, string $systemInstruction, ?string $requiredFunction): array
    {
        $baseUrl = rtrim((string) config('services.ai.base_url'), '/');
        $model = (string) config('services.ai.model');
        $payload = [
            'systemInstruction' => [
                'parts' => [['text' => $systemInstruction]],
            ],
            'contents' => $contents,
            'tools' => [
                ['functionDeclarations' => $this->toolDefinitions()],
            ],
            'generationConfig' => [
                'temperature' => 0.2,
                'maxOutputTokens' => 512,
            ],
        ];

        if ($requiredFunction !== null) {
            $payload['toolConfig'] = [
                'functionCallingConfig' => [
                    'mode' => 'ANY',
                    'allowedFunctionNames' => [$requiredFunction],
                ],
            ];
        }

        $request = Http::acceptJson()
            ->asJson()
            ->withHeaders(['x-goog-api-key' => (string) config('services.ai.api_key')])
            ->connectTimeout(5)
            ->timeout(30);
        $caBundle = config('services.ai.ca_bundle');

        if (is_string($caBundle) && $caBundle !== '') {
            $request = $request->withOptions(['verify' => $caBundle]);
        }

        $response = $request
            ->post($baseUrl.'/models/'.rawurlencode($model).':generateContent', $payload)
            ->throw();

        $data = $response->json();
        if (! is_array($data)) {
            throw new UnexpectedValueException('Layanan AI mengirim respons yang tidak dapat dibaca.');
        }

        return $data;
    }

    /**
     * @param  list<mixed>  $parts
     */
    private function answerFromParts(array $parts): ?string
    {
        $text = collect($parts)
            ->filter(static fn (mixed $part): bool => is_array($part) && is_string($part['text'] ?? null))
            ->pluck('text')
            ->implode("\n");
        $answer = trim($text);

        return $answer !== '' ? $answer : null;
    }

    /**
     * @param  list<array{role: string, content: string}>  $history
     */
    private function requiredFunction(array $history, string $prompt): ?string
    {
        $normalizedPrompt = mb_strtolower($prompt);
        $recentUserMessages = array_values(array_filter(
            array_map(
                static fn (array $message): ?string => $message['role'] === 'user' ? $message['content'] : null,
                array_slice($history, -6),
            ),
        ));
        $previousUserMessages = mb_strtolower(implode(' ', $recentUserMessages));
        $recommendationContext = preg_match('/\b(rekomendasi|rekomendasikan|sarankan|saran buku|pilihkan)\b/u', $previousUserMessages) === 1;
        $bookContext = preg_match('/\b(buku|ebook|koleksi|judul|penulis|pengarang|kategori|bacaan|novel|komik|sinopsis|ringkasan|ringkas|sampul|cover)\b/u', $previousUserMessages) === 1;
        $followUp = preg_match('/\b(lagi|lainnya|yang lain|berikutnya|itu|tersebut|tadi|lanjut|lebih lanjut|jelaskan|ringkas)\b/u', $normalizedPrompt) === 1;

        if (
            preg_match('/\b(rekomendasi|rekomendasikan|sarankan|saran buku|pilihkan)\b/u', $normalizedPrompt) === 1
            || (
                $followUp
                && $recommendationContext
            )
        ) {
            return 'recommend_books';
        }

        return preg_match('/\b(buku|ebook|koleksi|judul|penulis|pengarang|kategori|bacaan|novel|komik|sinopsis|ringkasan|ringkas|sampul|cover)\b/u', $normalizedPrompt) === 1
            || ($followUp && $bookContext)
            ? 'search_books'
            : null;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function toolDefinitions(): array
    {
        return [
            [
                'name' => 'search_books',
                'description' => 'Cari ebook yang tersedia di koleksi berdasarkan judul, penulis, atau kategori.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'query' => ['type' => 'STRING', 'description' => 'Kata kunci pencarian buku'],
                    ],
                    'required' => ['query'],
                ],
            ],
            [
                'name' => 'recommend_books',
                'description' => 'Rekomendasikan ebook yang tersedia dan sesuai dengan minat pengguna; jika minat tidak diketahui, gunakan kategori bacaan pengguna.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'interest' => ['type' => 'STRING', 'description' => 'Minat atau topik buku yang diinginkan pengguna'],
                    ],
                ],
            ],
        ];
    }

    private function redactSensitiveText(string $text): string
    {
        $text = preg_replace(
            '/\b(password|passphrase|kata\s+sandi|token|api[\s_-]?key|secret|nis|e-?mail)\b\s*(?::|=|\bis\b|\badalah\b)\s*[^\r\n,;]+/iu',
            '$1: [disamarkan]',
            $text,
        ) ?? $text;
        $text = preg_replace('/\bBearer\s+[A-Za-z0-9._~+\/=-]+/i', 'Bearer [disamarkan]', $text) ?? $text;

        return preg_replace('/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i', '[email disamarkan]', $text) ?? $text;
    }
}
