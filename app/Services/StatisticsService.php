<?php

namespace App\Services;

use App\Models\Book;
use App\Models\ReadingLog;
use App\Models\ReadingProgress;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

class StatisticsService
{
    /**
     * @param  array{mode: string, from: string, to: string, category?: int|null}  $filters
     * @return array{
     *     summary: list<array{period: string, started: int, completed: int, activeReaders: int}>,
     *     details: list<array{id: int, title: string, readers: int, started: int, currentlyReading: int, completed: int}>
     * }
     */
    public function report(array $filters): array
    {
        $from = Carbon::parse($filters['from'])->startOfDay();
        $to = Carbon::parse($filters['to'])->endOfDay();
        $mode = $filters['mode'];
        $periods = [];
        $cursor = $this->periodDate($from, $mode);
        $lastPeriod = $this->periodDate($to, $mode);

        while ($cursor->lte($lastPeriod)) {
            $key = $this->periodKey($cursor, $mode);
            $periods[$key] = [
                'period' => $key,
                'started' => 0,
                'completed' => 0,
                'activeReaders' => 0,
            ];
            $this->advancePeriod($cursor, $mode);
        }

        $bookFilter = fn (Builder $query): Builder => $query
            ->readable()
            ->when($filters['category'] ?? null, fn (Builder $query, int $category): Builder => $query->where('category_id', $category));
        $details = Book::query()
            ->where($bookFilter)
            ->orderBy('title')
            ->get(['id', 'title'])
            ->mapWithKeys(fn (Book $book): array => [$book->id => [
                'id' => $book->id,
                'title' => $book->title,
                'readers' => 0,
                'started' => 0,
                'currentlyReading' => 0,
                'completed' => 0,
                'readerIds' => [],
            ]])
            ->all();

        $started = ReadingProgress::query()
            ->whereHas('book', $bookFilter)
            ->whereBetween('started_at', [$from, $to])
            ->get(['book_id', 'started_at']);

        foreach ($started as $progress) {
            $period = $this->periodKey($this->periodDate($progress->started_at, $mode), $mode);
            $periods[$period]['started']++;
            $details[$progress->book_id]['started']++;
        }

        $completed = ReadingProgress::query()
            ->whereHas('book', $bookFilter)
            ->whereBetween('completed_at', [$from, $to])
            ->get(['book_id', 'completed_at']);

        foreach ($completed as $progress) {
            $period = $this->periodKey($this->periodDate($progress->completed_at, $mode), $mode);
            $periods[$period]['completed']++;
            $details[$progress->book_id]['completed']++;
        }

        ReadingProgress::query()
            ->whereNull('completed_at')
            ->whereHas('book', $bookFilter)
            ->get(['book_id'])
            ->each(function (ReadingProgress $progress) use (&$details): void {
                $details[$progress->book_id]['currentlyReading']++;
            });

        $readerSets = [];
        ReadingLog::query()
            ->where('source', 'ebook')
            ->whereDate('read_date', '>=', $from->toDateString())
            ->whereDate('read_date', '<=', $to->toDateString())
            ->whereHas('book', $bookFilter)
            ->get()
            ->each(function (ReadingLog $log) use (&$periods, &$readerSets, &$details, $mode): void {
                $period = $this->periodKey($this->periodDate(Carbon::parse($log->read_date), $mode), $mode);
                $readerSets[$period][$log->user_id] = true;
                $details[$log->book_id]['readerIds'][$log->user_id] = true;
            });

        foreach ($readerSets as $period => $readers) {
            $periods[$period]['activeReaders'] = count($readers);
        }

        foreach ($details as &$detail) {
            $detail['readers'] = count($detail['readerIds'] ?? []);
            unset($detail['readerIds']);
        }
        unset($detail);

        usort($details, static fn (array $first, array $second): int => (
            $second['readers'] <=> $first['readers']
        ) ?: strcmp($first['title'], $second['title']) ?: ($first['id'] <=> $second['id']));

        return [
            'summary' => array_values($periods),
            'details' => array_values($details),
        ];
    }

    /**
     * @return LengthAwarePaginator<int, array{username: string, progressPercent: int, lastReadAt: ?string}>
     */
    public function readersForBook(int $bookId): LengthAwarePaginator
    {
        $book = Book::query()->readable()->findOrFail($bookId);
        $pageCount = max((int) $book->page_count, (int) $book->total_pages);

        return ReadingProgress::query()
            ->with('user:id,username')
            ->where('book_id', $book->id)
            ->orderByDesc('last_read_at')
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (ReadingProgress $progress): array => [
                'username' => $progress->user->username,
                'progressPercent' => $pageCount > 0
                    ? max(0, min(100, (int) round($progress->last_page / $pageCount * 100)))
                    : 0,
                'lastReadAt' => $progress->last_read_at?->toIso8601String(),
            ]);
    }

    private function periodDate(Carbon $date, string $mode): Carbon
    {
        return match ($mode) {
            'mingguan' => $date->copy()->startOfWeek(Carbon::MONDAY),
            'bulanan' => $date->copy()->startOfMonth(),
            default => $date->copy()->startOfDay(),
        };
    }

    private function periodKey(Carbon $date, string $mode): string
    {
        return match ($mode) {
            'bulanan' => $date->format('Y-m'),
            default => $date->toDateString(),
        };
    }

    private function advancePeriod(Carbon $date, string $mode): void
    {
        match ($mode) {
            'mingguan' => $date->addWeek(),
            'bulanan' => $date->addMonth(),
            default => $date->addDay(),
        };
    }
}
