<?php

namespace App\Services;

use App\Models\Book;
use App\Models\ReadingLog;
use App\Models\ReadingProgress;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

class ReadingRankingService
{
    public function rankedReaders(): LengthAwarePaginator
    {
        $readingStats = ReadingLog::query()
            ->select('user_id')
            ->selectRaw('COUNT(DISTINCT book_id) AS books_read_count')
            ->selectRaw('MAX(read_date) AS last_read_date')
            ->groupBy('user_id');
        $progressStats = ReadingProgress::query()
            ->select('user_id')
            ->selectRaw('COUNT(CASE WHEN completed_at IS NOT NULL THEN 1 END) AS books_completed_count')
            ->selectRaw('COUNT(CASE WHEN completed_at IS NULL THEN 1 END) AS currently_reading_count')
            ->selectRaw('MAX(last_read_at) AS progress_last_read_at')
            ->groupBy('user_id');

        $readers = User::query()
            ->leftJoinSub($readingStats, 'reading_stats', 'reading_stats.user_id', '=', 'users.id')
            ->leftJoinSub($progressStats, 'progress_stats', 'progress_stats.user_id', '=', 'users.id')
            ->where('users.role', 'pengguna')
            ->where(static fn (Builder $query): Builder => $query
                ->whereNotNull('reading_stats.user_id')
                ->orWhereNotNull('progress_stats.user_id'))
            ->select('users.id', 'users.username', 'users.nis', 'users.class_name')
            ->selectRaw('COALESCE(reading_stats.books_read_count, 0) AS books_read_count')
            ->selectRaw('COALESCE(progress_stats.books_completed_count, 0) AS books_completed_count')
            ->selectRaw('COALESCE(progress_stats.currently_reading_count, 0) AS currently_reading_count')
            ->addSelect('reading_stats.last_read_date', 'progress_stats.progress_last_read_at')
            ->orderByDesc('books_read_count')
            ->orderByDesc('books_completed_count')
            ->orderBy('users.username')
            ->orderBy('users.id')
            ->paginate(20)
            ->withQueryString();

        $firstRank = $readers->firstItem() ?? 1;

        return $readers->through(static function (User $user, int $index) use ($firstRank): array {
            $lastReadDates = array_filter([
                $user->last_read_date === null ? null : Carbon::parse($user->last_read_date)->toDateString(),
                $user->progress_last_read_at === null ? null : Carbon::parse($user->progress_last_read_at)->toDateString(),
            ]);

            return [
                'id' => $user->id,
                'rank' => $firstRank + $index,
                'username' => $user->username,
                'nis' => $user->nis,
                'className' => $user->class_name,
                'booksReadCount' => (int) $user->books_read_count,
                'booksCompletedCount' => (int) $user->books_completed_count,
                'currentlyReadingCount' => (int) $user->currently_reading_count,
                'lastReadAt' => $lastReadDates === []
                    ? null
                    : Carbon::parse(max($lastReadDates))->toIso8601String(),
            ];
        });
    }

    /**
     * @return LengthAwarePaginator<int, array{
     *     id: int,
     *     title: string,
     *     author: string,
     *     type: string,
     *     status: string,
     *     progressPercent: ?int,
     *     lastReadAt: ?string
     * }>
     */
    public function booksReadBy(User $reader): LengthAwarePaginator
    {
        return Book::query()
            ->where(function (Builder $query) use ($reader): void {
                $query->whereHas('readingLogs', fn (Builder $logs): Builder => $logs->where('user_id', $reader->id))
                    ->orWhereHas('readingProgress', fn (Builder $progress): Builder => $progress->where('user_id', $reader->id));
            })
            ->with([
                'readingProgress' => static function (HasMany $progress) use ($reader): void {
                    $progress->where('user_id', $reader->id)
                        ->select('id', 'book_id', 'user_id', 'last_page', 'completed_at');
                },
            ])
            ->withMax([
                'readingLogs as last_read_log_date' => fn (Builder $logs): Builder => $logs->where('user_id', $reader->id),
            ], 'read_date')
            ->withMax([
                'readingProgress as last_read_progress_at' => fn (Builder $progress): Builder => $progress->where('user_id', $reader->id),
            ], 'last_read_at')
            ->orderByDesc('last_read_log_date')
            ->orderByDesc('last_read_progress_at')
            ->orderBy('title')
            ->paginate(20)
            ->withQueryString()
            ->through(static function (Book $book): array {
                $progress = $book->readingProgress->first();
                $pageCount = max((int) $book->page_count, (int) $book->total_pages);
                $lastReadDates = array_filter([
                    $book->last_read_log_date === null ? null : Carbon::parse($book->last_read_log_date)->toDateString(),
                    $book->last_read_progress_at === null ? null : Carbon::parse($book->last_read_progress_at)->toDateString(),
                ]);

                return [
                    'id' => $book->id,
                    'title' => $book->title,
                    'author' => $book->author,
                    'type' => $book->type,
                    'status' => $progress?->completed_at !== null
                        ? 'Selesai dibaca'
                        : ($progress === null ? 'Log bacaan tercatat' : 'Sedang dibaca'),
                    'progressPercent' => $progress !== null && $pageCount > 0
                        ? max(0, min(100, (int) round($progress->last_page / $pageCount * 100)))
                        : null,
                    'lastReadAt' => $lastReadDates === []
                        ? null
                        : Carbon::parse(max($lastReadDates))->toIso8601String(),
                ];
            });
    }
}
