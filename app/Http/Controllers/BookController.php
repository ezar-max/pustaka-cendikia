<?php

namespace App\Http\Controllers;

use App\Http\Requests\BookFilterRequest;
use App\Models\Book;
use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class BookController extends Controller
{
    public function dashboard(): Response
    {
        $popularBooks = Book::query()
            ->with('category:id,name')
            ->withCount('readingLogs')
            ->where('is_active', true)
            ->orderByDesc('reading_logs_count')
            ->limit(5)
            ->get()
            ->map(fn (Book $book): array => $this->presentBook($book));

        return Inertia::render('Dashboard', [
            'popularBooks' => $popularBooks,
            'totalBooks' => Book::query()->where('is_active', true)->count(),
        ]);
    }

    public function index(BookFilterRequest $request): Response
    {
        $filters = $request->validated();
        $books = Book::query()
            ->with('category:id,name')
            ->where('is_active', true)
            ->when($filters['q'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('title', 'like', "%{$search}%")
                        ->orWhere('author', 'like', "%{$search}%");
                });
            })
            ->when($filters['category'] ?? null, fn (Builder $query, int $categoryId) => $query->where('category_id', $categoryId))
            ->when($filters['type'] ?? null, fn (Builder $query, string $type) => $query->where('type', $type))
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Book $book): array => $this->presentBook($book));

        return Inertia::render('Books/Index', [
            'books' => $books,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'q' => $filters['q'] ?? '',
                'category' => isset($filters['category']) ? (int) $filters['category'] : null,
                'type' => $filters['type'] ?? '',
            ],
        ]);
    }

    public function show(Request $request, Book $book): Response
    {
        abort_unless($book->is_active, 404);
        $book->load(['category:id,name', 'reviews.user:id,username']);
        $userReview = $request->user()->reviews()->where('book_id', $book->id)->first();

        return Inertia::render('Books/Show', [
            'book' => [
                ...$this->presentBook($book),
                'description' => $book->description,
                'publisher' => $book->publisher,
                'year' => $book->year,
                'isbn' => $book->isbn,
                'stockAvailable' => $book->stock_available,
                'shelfLocation' => $book->shelf_location,
                'averageRating' => round((float) $book->reviews->avg('rating'), 1),
                'isFavorite' => $request->user()->favorites()->where('book_id', $book->id)->exists(),
                'myReview' => $userReview ? [
                    'rating' => $userReview->rating,
                    'comment' => $userReview->comment,
                ] : null,
                'reviews' => $book->reviews->map(fn ($review): array => [
                    'rating' => $review->rating,
                    'comment' => $review->comment,
                    'username' => $review->user->username,
                ]),
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function presentBook(Book $book): array
    {
        return [
            'id' => $book->id,
            'title' => $book->title,
            'author' => $book->author,
            'category' => $book->category->name,
            'type' => $book->type,
            'coverUrl' => $book->cover_path ? Storage::disk('public')->url($book->cover_path) : null,
        ];
    }
}
