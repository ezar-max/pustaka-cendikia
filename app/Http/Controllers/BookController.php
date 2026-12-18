<?php

namespace App\Http\Controllers;

use App\Http\Requests\BookFilterRequest;
use App\Models\Book;
use App\Models\Category;
use App\Models\ReadingProgress;
use App\Services\BookRecommendationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookController extends Controller
{
    public function dashboard(Request $request, BookRecommendationService $recommendations): Response
    {
        $weekStart = today()->subDays(6)->toDateString();
        $weeklyTopBooks = Book::query()
            ->with('category:id,name')
            ->withCount([
                'readingLogs as weekly_reading_count' => fn (Builder $query) => $query->where('read_date', '>=', $weekStart),
            ])
            ->readable()
            ->whereHas('readingLogs', fn (Builder $query): Builder => $query
                ->where('source', 'ebook')
                ->where('read_date', '>=', $weekStart))
            ->orderByDesc('weekly_reading_count')
            ->limit(5)
            ->get()
            ->map(fn (Book $book): array => [
                ...$this->presentBook($book),
                'readingCount' => (int) $book->weekly_reading_count,
            ]);

        $continueReading = $request->user()->readingProgress()
            ->with('book.category:id,name')
            ->whereNull('completed_at')
            ->whereHas('book', function (Builder $query): void {
                $query->readable()
                    ->whereNotNull('page_count')
                    ->where('page_count', '>', 0);
            })
            ->latest('last_read_at')
            ->limit(4)
            ->get()
            ->map(function (ReadingProgress $progress): array {
                $pageCount = (int) $progress->book->page_count;

                return [
                    ...$this->presentBook($progress->book),
                    'lastPage' => $progress->last_page,
                    'pageCount' => $pageCount,
                    'progressPercent' => max(0, min(100, (int) round($progress->last_page / $pageCount * 100))),
                    'lastReadAt' => $progress->last_read_at?->format(DATE_ATOM),
                ];
            });

        $newBooks = Book::query()
            ->with('category:id,name')
            ->readable()
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn (Book $book): array => $this->presentBook($book));

        $readingProgress = $request->user()->readingProgress()
            ->whereHas('book', fn (Builder $query): Builder => $query->readable());
        $weeklyActivity = collect(range(6, 0))
            ->map(function (int $daysAgo) use ($request): array {
                $date = today()->subDays($daysAgo);
                $bookCount = $request->user()->readingLogs()
                    ->where('source', 'ebook')
                    ->whereDate('read_date', $date)
                    ->distinct('book_id')
                    ->count('book_id');

                return [
                    'date' => $date->toDateString(),
                    'label' => $date->isoFormat('ddd'),
                    'bookCount' => $bookCount,
                ];
            })
            ->all();

        return Inertia::render('Dashboard', [
            'weeklyTopBooks' => $weeklyTopBooks,
            'continueReading' => $continueReading,
            'newBooks' => $newBooks,
            'recommendedBooks' => $recommendations->forUser($request->user(), 6)
                ->map(fn (Book $book): array => $this->presentBook($book)),
            'readingStats' => [
                'currentlyReading' => (clone $readingProgress)->whereNull('completed_at')->count(),
                'completedBooks' => (clone $readingProgress)->whereNotNull('completed_at')->count(),
                'activeDays' => collect($weeklyActivity)->where('bookCount', '>', 0)->count(),
            ],
            'weeklyActivity' => $weeklyActivity,
            'categories' => Category::query()
                ->whereHas('books', fn (Builder $query): Builder => $query->readable())
                ->orderBy('name')
                ->get(['id', 'name']),
            'username' => $request->user()->username,
            'totalBooks' => Book::query()->readable()->count(),
        ]);
    }

    public function index(BookFilterRequest $request): Response
    {
        $filters = $request->validated();
        $books = Book::query()
            ->with('category:id,name')
            ->where(function (Builder $query): void {
                $query->readable()
                    ->orWhere(function (Builder $physicalBooks): void {
                        $physicalBooks->where('is_active', true)
                            ->where('type', 'fisik');
                    });
            })
            ->when($filters['type'] ?? null, fn (Builder $query, string $type) => $query->where('type', $type))
            ->when($filters['q'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('title', 'like', "%{$search}%")
                        ->orWhere('author', 'like', "%{$search}%");
                });
            })
            ->when($filters['category'] ?? null, fn (Builder $query, int $categoryId) => $query->where('category_id', $categoryId))
            ->when($filters['author'] ?? null, fn (Builder $query, string $author) => $query->where('author', 'like', "%{$author}%"))
            ->when(($filters['sort'] ?? 'newest') === 'title', fn (Builder $query) => $query->orderBy('title'))
            ->when(($filters['sort'] ?? 'newest') === 'popular', fn (Builder $query) => $query
                ->withCount('readingProgress')
                ->orderByDesc('reading_progress_count'))
            ->when(($filters['sort'] ?? 'newest') === 'newest', fn (Builder $query) => $query->latest())
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Book $book): array => $this->presentBook($book));

        return Inertia::render('Books/Index', [
            'books' => $books,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'q' => $filters['q'] ?? '',
                'author' => $filters['author'] ?? '',
                'category' => isset($filters['category']) ? (int) $filters['category'] : null,
                'sort' => $filters['sort'] ?? 'newest',
                'type' => $filters['type'] ?? '',
            ],
        ]);
    }

    public function show(Request $request, Book $book): Response
    {
        $isPhysicalBook = $book->type === 'fisik';
        abort_unless(
            $book->is_active && ($isPhysicalBook || ($book->type === 'ebook' && ($book->pdf_path ?? $book->file_path) !== null)),
            404,
        );
        $book->load(['category:id,name', 'reviews.user:id,username']);
        $userReview = $request->user()->reviews()->where('book_id', $book->id)->first();
        $readingProgress = $isPhysicalBook
            ? null
            : $request->user()->readingProgress()->where('book_id', $book->id)->first();

        return Inertia::render('Books/Show', [
            'book' => [
                ...$this->presentBook($book),
                'description' => $book->description,
                'publisher' => $book->publisher,
                'year' => $book->year,
                'isbn' => $book->isbn,
                'pageCount' => (int) ($book->total_pages ?: $book->page_count),
                'stockAvailable' => $book->stock_available,
                'shelfLocation' => $book->shelf_location,
                'readingProgress' => $readingProgress ? [
                    'lastPage' => $readingProgress->last_page,
                    'startedAt' => $readingProgress->started_at?->toIso8601String(),
                    'lastReadAt' => $readingProgress->last_read_at?->toIso8601String(),
                    'completedAt' => $readingProgress->completed_at?->toIso8601String(),
                ] : null,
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
        $coverImage = $book->coverImage();

        return [
            'id' => $book->id,
            'title' => $book->title,
            'author' => $book->author,
            'category' => $book->category->name,
            'categoryId' => $book->category_id,
            'type' => $book->type,
            'coverUrl' => $coverImage['url'],
            'coverSrcSet' => $coverImage['srcSet'],
            'fileAvailable' => $book->type === 'fisik' || ($book->pdf_path ?? $book->file_path) !== null,
            'stockAvailable' => $book->stock_available,
        ];
    }
}
