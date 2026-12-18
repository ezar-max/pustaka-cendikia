<?php

namespace App\Services;

use App\Models\Book;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class AiToolExecutor
{
    public function __construct(private readonly BookRecommendationService $recommendations) {}

    /**
     * @param  array<string, mixed>  $arguments
     * @return array<string, mixed>|list<array<string, mixed>>
     */
    public function execute(User $user, string $name, array $arguments): array
    {
        return match ($name) {
            'search_books' => $this->searchBooks($arguments),
            'recommend_books' => $this->recommendBooks($user, $arguments),
            default => ['error' => 'Fungsi data tersebut tidak tersedia.'],
        };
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
            ->readable()
            ->with('category:id,name')
            ->where(function (Builder $query) use ($term): void {
                $query->where('title', 'like', "%{$term}%")
                    ->orWhere('author', 'like', "%{$term}%")
                    ->orWhere('description', 'like', "%{$term}%")
                    ->orWhereHas('category', fn (Builder $category): Builder => $category->where('name', 'like', "%{$term}%"));
            })
            ->orderBy('title')
            ->limit(10)
            ->get()
            ->map(fn (Book $book): array => $this->bookDetails($book))
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function recommendBooks(User $user, array $arguments): array
    {
        return $this->recommendations->forUser($user, 5, $this->searchTerm($arguments, 'interest'))
            ->map(fn (Book $book): array => $this->bookDetails($book))
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function bookDetails(Book $book): array
    {
        $coverImage = $book->coverImage();

        return [
            'id' => $book->id,
            'title' => $book->title,
            'author' => $book->author,
            'category' => $book->category->name,
            'description' => Str::limit((string) $book->description, 240),
            'coverUrl' => $coverImage['url'],
            'detailUrl' => route('books.show', ['book' => $book->id], false),
            'readUrl' => route('reader.show', ['book' => $book->id], false),
        ];
    }

    /**
     * @param  array<string, mixed>  $arguments
     */
    private function searchTerm(array $arguments, string $key): ?string
    {
        $term = $arguments[$key] ?? null;

        return is_string($term) && trim($term) !== '' ? mb_substr(trim($term), 0, 100) : null;
    }
}
