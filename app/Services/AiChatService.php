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
     */
    public function reply(User $user, array $history, string $prompt): string
    {
        $messages = [
            [
                'role' => 'system',
                'content' => 'Anda adalah asisten perpustakaan Pustaka Cendikia. Jawab selalu dalam Bahasa Indonesia. '
                    .'Gunakan fungsi yang tersedia untuk menjawab data akun, peminjaman, denda, stok, aturan, dan rekomendasi. '
                    .'Data pribadi selalu terikat pada akun yang sedang masuk; jangan meminta, mengungkapkan, atau menebak password, email, atau NIS. '
                    .'Jika data tidak tersedia, sampaikan dengan jujur. Untuk tindakan yang memerlukan petugas, arahkan pengguna ke Chat Admin.',
            ],
            ...$history,
            ['role' => 'user', 'content' => $prompt],
        ];

        $response = $this->requestModel($messages);

        for ($round = 0; $round < 2; $round++) {
            $assistantMessage = data_get($response, 'choices.0.message');
            if (! is_array($assistantMessage)) {
                throw new UnexpectedValueException('Respons layanan AI tidak memiliki pesan yang valid.');
            }

            $toolCalls = $assistantMessage['tool_calls'] ?? [];
            if (! is_array($toolCalls) || $toolCalls === []) {
                return is_string($assistantMessage['content'] ?? null) && trim($assistantMessage['content']) !== ''
                    ? trim($assistantMessage['content'])
                    : 'Maaf, saya belum dapat menyusun jawaban. Silakan coba lagi.';
            }

            $messages[] = $assistantMessage;
            foreach ($toolCalls as $toolCall) {
                $id = $toolCall['id'] ?? null;
                $name = data_get($toolCall, 'function.name');
                $rawArguments = data_get($toolCall, 'function.arguments', '{}');
                $arguments = is_string($rawArguments) ? json_decode($rawArguments, true) : [];

                if (! is_string($id) || ! is_string($name)) {
                    continue;
                }

                $result = $this->tools->execute($user, $name, is_array($arguments) ? $arguments : []);
                $messages[] = [
                    'role' => 'tool',
                    'tool_call_id' => $id,
                    'content' => json_encode($result, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
                ];
            }

            $response = $this->requestModel($messages);
        }

        $content = data_get($response, 'choices.0.message.content');

        return is_string($content) && trim($content) !== ''
            ? trim($content)
            : 'Maaf, saya belum dapat menyusun jawaban dari data yang tersedia. Silakan coba lagi.';
    }

    /**
     * @param  list<array<string, mixed>>  $messages
     * @return array<string, mixed>
     */
    private function requestModel(array $messages): array
    {
        $baseUrl = rtrim((string) config('services.ai.base_url'), '/');
        $response = Http::acceptJson()
            ->withToken((string) config('services.ai.api_key'))
            ->timeout(30)
            ->post($baseUrl.'/chat/completions', [
                'model' => config('services.ai.model'),
                'messages' => $messages,
                'tools' => $this->toolDefinitions(),
                'tool_choice' => 'auto',
                'temperature' => 0.2,
            ])
            ->throw();

        $data = $response->json();
        if (! is_array($data)) {
            throw new UnexpectedValueException('Layanan AI mengirim respons yang tidak dapat dibaca.');
        }

        return $data;
    }

    /**
     * @return list<array{type: string, function: array<string, mixed>}>
     */
    private function toolDefinitions(): array
    {
        return [
            $this->tool('get_my_active_loans', 'Lihat peminjaman aktif milik pengguna yang sedang masuk.'),
            $this->tool('get_my_loan_history', 'Lihat riwayat peminjaman milik pengguna yang sedang masuk.'),
            $this->tool('get_my_fines', 'Lihat rincian denda milik pengguna yang sedang masuk.'),
            $this->tool('search_books', 'Cari buku aktif berdasarkan judul, penulis, atau kategori.', [
                'query' => ['type' => 'string', 'description' => 'Kata kunci pencarian buku'],
            ], ['query']),
            $this->tool('get_book_availability', 'Periksa ketersediaan dan lokasi rak buku berdasarkan judul.', [
                'title' => ['type' => 'string', 'description' => 'Judul atau bagian judul buku'],
            ], ['title']),
            $this->tool('get_library_rules', 'Lihat aturan pinjam dan denda yang sedang berlaku.'),
            $this->tool('recommend_books', 'Rekomendasikan buku berdasarkan kategori yang sering dibaca pengguna.'),
        ];
    }

    /**
     * @param  array<string, array{type: string, description: string}>  $properties
     * @param  list<string>  $required
     * @return array{type: string, function: array<string, mixed>}
     */
    private function tool(string $name, string $description, array $properties = [], array $required = []): array
    {
        return [
            'type' => 'function',
            'function' => [
                'name' => $name,
                'description' => $description,
                'parameters' => [
                    'type' => 'object',
                    'properties' => $properties,
                    'required' => $required,
                    'additionalProperties' => false,
                ],
            ],
        ];
    }
}
