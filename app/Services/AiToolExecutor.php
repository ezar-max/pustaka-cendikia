<?php

namespace App\Services;

use App\Models\Book;
use App\Models\Loan;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class AiToolExecutor
{
    /**
     * @param  array<string, mixed>  $arguments
     * @return array<string, mixed>|list<array<string, mixed>>
     */
    public function execute(User $user, string $name, array $arguments): array
    {
        return match ($name) {
            'get_my_active_loans' => $this->activeLoans($user),
            'get_my_loan_history' => $this->loanHistory($user),
            'get_my_fines' => $this->fines($user),
            'search_books' => $this->searchBooks($arguments),
            'get_book_availability' => $this->bookAvailability($arguments),
            'get_library_rules' => $this->libraryRules(),
            'recommend_books' => $this->recommendBooks($user),
            default => ['error' => 'Fungsi data tersebut tidak tersedia.'],
        };
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function activeLoans(User $user): array
    {
        return $user->loans()
            ->whereIn('status', [Loan::STATUS_WAITING, Loan::STATUS_APPROVED, Loan::STATUS_BORROWED])
            ->with('book:id,title')
            ->latest('requested_at')
            ->limit(10)
            ->get()
            ->map(fn (Loan $loan): array => [
                'title' => $loan->book->title,
                'status' => $loan->status,
                'borrowed_at' => $loan->borrowed_at?->toIso8601String(),
                'due_at' => $loan->due_at?->toIso8601String(),
            ])
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function loanHistory(User $user): array
    {
        return $user->loans()
            ->with('book:id,title')
            ->latest('requested_at')
            ->limit(20)
            ->get()
            ->map(fn (Loan $loan): array => [
                'title' => $loan->book->title,
                'status' => $loan->status,
                'requested_at' => $loan->requested_at?->toIso8601String(),
                'due_at' => $loan->due_at?->toIso8601String(),
                'returned_at' => $loan->returned_at?->toIso8601String(),
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function fines(User $user): array
    {
        $loans = $user->loans()
            ->where('fine_amount', '>', 0)
            ->with('book:id,title')
            ->latest('requested_at')
            ->get();

        return [
            'total' => $loans->sum('fine_amount'),
            'items' => $loans->map(fn (Loan $loan): array => [
                'title' => $loan->book->title,
                'amount' => $loan->fine_amount,
                'paid' => $loan->fine_paid_at !== null,
            ])->all(),
        ];
    }

    /**
     * @param  array<string, mixed>  $arguments
     * @return list<array<string, mixed>>|array<string, string>
     */
    private function searchBooks(array $arguments): array
    {
        $term = $this->searchTerm($arguments, 'query');
        if ($term === null) {
            return ['error' => 'Kata pencarian buku tidak tersedia.'];
        }

        return Book::query()
            ->with('category:id,name')
            ->where('is_active', true)
            ->where(function (Builder $query) use ($term): void {
                $query->where('title', 'like', "%{$term}%")
                    ->orWhere('author', 'like', "%{$term}%")
                    ->orWhereHas('category', fn (Builder $category) => $category->where('name', 'like', "%{$term}%"));
            })
            ->orderBy('title')
            ->limit(10)
            ->get()
            ->map(fn (Book $book): array => [
                'title' => $book->title,
                'author' => $book->author,
                'category' => $book->category->name,
                'type' => $book->type,
            ])
            ->all();
    }

    /**
     * @param  array<string, mixed>  $arguments
     * @return list<array<string, mixed>>|array<string, string>
     */
    private function bookAvailability(array $arguments): array
    {
        $term = $this->searchTerm($arguments, 'title');
        if ($term === null) {
            return ['error' => 'Judul buku tidak tersedia.'];
        }

        return Book::query()
            ->with('category:id,name')
            ->where('is_active', true)
            ->where('title', 'like', "%{$term}%")
            ->orderBy('title')
            ->limit(5)
            ->get()
            ->map(fn (Book $book): array => [
                'title' => $book->title,
                'category' => $book->category->name,
                'type' => $book->type,
                'stock_available' => $book->type === 'fisik' ? $book->stock_available : null,
                'shelf_location' => $book->type === 'fisik' ? $book->shelf_location : null,
            ])
            ->all();
    }

    /**
     * @return array<string, int>
     */
    private function libraryRules(): array
    {
        return [
            'max_loans' => $this->setting('max_loans', 3),
            'loan_days' => $this->setting('loan_days', 7),
            'max_extend' => $this->setting('max_extend', 1),
            'pickup_days' => $this->setting('pickup_days', 2),
            'fine_per_day' => $this->setting('fine_per_day', 1000),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function recommendBooks(User $user): array
    {
        $categoryIds = DB::table('reading_logs')
            ->join('books', 'books.id', '=', 'reading_logs.book_id')
            ->where('reading_logs.user_id', $user->id)
            ->select('books.category_id')
            ->selectRaw('COUNT(*) as reads')
            ->groupBy('books.category_id')
            ->orderByDesc('reads')
            ->limit(3)
            ->pluck('category_id')
            ->all();

        return Book::query()
            ->with('category:id,name')
            ->withCount('readingLogs')
            ->where('is_active', true)
            ->when($categoryIds !== [], fn (Builder $query) => $query->whereIn('category_id', $categoryIds))
            ->whereDoesntHave('readingLogs', fn (Builder $query) => $query->where('user_id', $user->id))
            ->orderByDesc('reading_logs_count')
            ->limit(5)
            ->get()
            ->map(fn (Book $book): array => [
                'title' => $book->title,
                'category' => $book->category->name,
                'type' => $book->type,
            ])
            ->all();
    }

    /**
     * @param  array<string, mixed>  $arguments
     */
    private function searchTerm(array $arguments, string $key): ?string
    {
        $term = $arguments[$key] ?? null;

        return is_string($term) && trim($term) !== '' ? mb_substr(trim($term), 0, 100) : null;
    }

    private function setting(string $key, int $default): int
    {
        $value = Setting::query()->where('key', $key)->value('value');

        return is_numeric($value) ? max(0, (int) $value) : $default;
    }
}
