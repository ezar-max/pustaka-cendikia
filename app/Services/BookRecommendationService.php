<?php

namespace App\Services;

use App\Models\Book;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class BookRecommendationService
{
    /**
     * @return Collection<int, Book>
     */
    public function forUser(User $user, int $limit = 8, ?string $interest = null): Collection
    {
        $categoryIds = $user->readingProgress()
            ->whereHas('book', fn (Builder $query): Builder => $query->readable())
            ->with('book:id,category_id')
            ->get()
            ->pluck('book.category_id')
            ->countBy()
            ->sortDesc()
            ->keys()
            ->take(3)
            ->map(static fn (int|string $categoryId): int => (int) $categoryId)
            ->all();

        $query = Book::query()
            ->readable()
            ->with('category:id,name')
            ->withCount('readingProgress')
            ->whereDoesntHave('readingProgress', fn (Builder $query): Builder => $query->where('user_id', $user->id));

        $terms = $interest === null
            ? []
            : array_slice(array_filter(
                preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower(trim($interest))) ?: [],
                static fn (string $term): bool => mb_strlen($term) >= 3
                    && ! in_array($term, ['buku', 'tentang', 'untuk', 'dan', 'yang', 'dengan', 'saya'], true),
            ), 0, 5);

        if ($terms !== []) {
            $matchesInterest = function (Builder $books) use ($terms): void {
                $books->where(function (Builder $matches) use ($terms): void {
                    foreach ($terms as $term) {
                        $like = "%{$term}%";
                        $matches->orWhere('title', 'like', $like)
                            ->orWhere('author', 'like', $like)
                            ->orWhere('description', 'like', $like)
                            ->orWhereHas('category', fn (Builder $category): Builder => $category->where('name', 'like', $like));
                    }
                });
            };

            if ((clone $query)->where($matchesInterest)->exists()) {
                $query->where($matchesInterest);
            }
        }

        if ($categoryIds !== []) {
            $placeholders = implode(', ', array_fill(0, count($categoryIds), '?'));
            $query->orderByRaw("CASE WHEN category_id IN ({$placeholders}) THEN 0 ELSE 1 END", $categoryIds);
        }

        return $query
            ->orderByDesc('reading_progress_count')
            ->latest()
            ->limit($limit)
            ->get();
    }
}
