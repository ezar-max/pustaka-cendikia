<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\ReadingProgress;
use App\Services\BookRecommendationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReadingLibraryController extends Controller
{
    public function index(Request $request, BookRecommendationService $recommendations): Response
    {
        $progress = $request->user()->readingProgress()
            ->whereHas('book', fn (Builder $query): Builder => $query->readable())
            ->with('book.category:id,name')
            ->latest('last_read_at')
            ->get()
            ->map(fn (ReadingProgress $item): array => $this->presentProgress($item));

        $recommendedBooks = $recommendations->forUser($request->user());
        $notStarted = Book::query()
            ->readable()
            ->whereDoesntHave('readingProgress', fn (Builder $query): Builder => $query->where('user_id', $request->user()->id))
            ->whereNotIn('id', $recommendedBooks->modelKeys())
            ->with('category:id,name')
            ->latest()
            ->limit(8)
            ->get()
            ->map(fn (Book $book): array => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author,
                'category' => $book->category->name,
                'coverUrl' => $book->coverImage()['url'],
            ]);

        return Inertia::render('ReadingLibrary/Index', [
            'currentlyReading' => $progress->whereNull('completedAt')->values(),
            'completedBooks' => $progress->whereNotNull('completedAt')->values(),
            'recommendedBooks' => $recommendedBooks
                ->map(fn (Book $book): array => [
                    'id' => $book->id,
                    'title' => $book->title,
                    'author' => $book->author,
                    'category' => $book->category->name,
                    'coverUrl' => $book->coverImage()['url'],
                ]),
            'notStartedBooks' => $notStarted,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function presentProgress(ReadingProgress $progress): array
    {
        $pageCount = max(0, (int) $progress->book->page_count);
        $isCompleted = $progress->completed_at !== null;
        $lastPage = $isCompleted && $pageCount > 0 ? $pageCount : $progress->last_page;
        $progressPercent = $isCompleted
            ? 100
            : ($pageCount > 0
                ? max(0, min(100, (int) round($progress->last_page / $pageCount * 100)))
                : 0);

        return [
            'id' => $progress->book->id,
            'title' => $progress->book->title,
            'author' => $progress->book->author,
            'category' => $progress->book->category->name,
            'coverUrl' => $progress->book->coverImage()['url'],
            'lastPage' => $lastPage,
            'pageCount' => $pageCount,
            'progressPercent' => $progressPercent,
            'startedAt' => $progress->started_at?->toIso8601String(),
            'lastReadAt' => $progress->last_read_at?->toIso8601String(),
            'completedAt' => $progress->completed_at?->toIso8601String(),
        ];
    }
}
