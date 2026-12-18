<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Message;
use App\Models\ReadingLog;
use App\Models\ReadingProgress;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $today = today();
        $monthStart = $today->copy()->subMonths(5)->startOfMonth();
        $last30Days = $today->copy()->subDays(29)->startOfDay();
        $monthlyTrend = $this->readingTrend($monthStart, $today->copy()->endOfDay(), 'month');
        $weeklyTrend = $this->readingTrend($today->copy()->subDays(6)->startOfDay(), $today->copy()->endOfDay(), 'day');

        $popularBooks = Book::query()
            ->readable()
            ->with('category:id,name')
            ->withCount('readingProgress')
            ->orderByDesc('reading_progress_count')
            ->limit(8)
            ->get()
            ->map(fn (Book $book): array => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author,
                'category' => $book->category->name,
                'readers' => $book->reading_progress_count,
            ]);

        $recentReading = ReadingProgress::query()
            ->with(['user:id,username,nis', 'book:id,title,page_count'])
            ->whereHas('book', fn (Builder $query): Builder => $query->readable())
            ->latest('last_read_at')
            ->limit(8)
            ->get()
            ->map(fn (ReadingProgress $progress): array => [
                'id' => $progress->id,
                'username' => $progress->user->username,
                'nis' => $progress->user->nis,
                'title' => $progress->book->title,
                'lastPage' => $progress->last_page,
                'pageCount' => $progress->book->page_count,
                'completed' => $progress->completed_at !== null,
                'lastReadAt' => $progress->last_read_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'digitalBooks' => Book::query()->readable()->count(),
                'members' => User::query()->where('role', 'pengguna')->where('is_active', true)->count(),
                'currentlyReading' => ReadingProgress::query()
                    ->whereNull('completed_at')
                    ->whereHas('book', fn (Builder $query): Builder => $query->readable())
                    ->count(),
                'completedBooks' => ReadingProgress::query()
                    ->whereNotNull('completed_at')
                    ->whereHas('book', fn (Builder $query): Builder => $query->readable())
                    ->count(),
                'activeReaders' => ReadingLog::query()
                    ->where('source', 'ebook')
                    ->whereDate('read_date', '>=', $last30Days->toDateString())
                    ->distinct('user_id')
                    ->count('user_id'),
                'unreadMessages' => Message::query()
                    ->whereNull('read_at')
                    ->whereHas('sender', fn (Builder $query): Builder => $query->where('role', 'pengguna'))
                    ->count(),
            ],
            'weeklyTrend' => $weeklyTrend,
            'monthlyTrend' => $monthlyTrend,
            'popularBooks' => $popularBooks,
            'recentReading' => $recentReading,
        ]);
    }

    /**
     * @return list<array{period: string, started: int, completed: int, activeReaders: int}>
     */
    private function readingTrend(Carbon $from, Carbon $to, string $unit): array
    {
        $periods = [];
        $cursor = $unit === 'month' ? $from->copy()->startOfMonth() : $from->copy()->startOfDay();
        $last = $unit === 'month' ? $to->copy()->startOfMonth() : $to->copy()->startOfDay();

        while ($cursor->lte($last)) {
            $key = $unit === 'month' ? $cursor->format('Y-m') : $cursor->toDateString();
            $periods[$key] = [
                'period' => $unit === 'month' ? $cursor->locale('id')->translatedFormat('M y') : $cursor->locale('id')->translatedFormat('D d M'),
                'started' => 0,
                'completed' => 0,
                'activeReaders' => 0,
            ];
            $unit === 'month' ? $cursor->addMonth() : $cursor->addDay();
        }

        $started = ReadingProgress::query()
            ->whereHas('book', fn (Builder $query): Builder => $query->readable())
            ->whereBetween('started_at', [$from, $to])
            ->get(['started_at']);

        foreach ($started as $progress) {
            $key = $this->trendKey($progress->started_at, $unit);
            if (isset($periods[$key])) {
                $periods[$key]['started']++;
            }
        }

        $completed = ReadingProgress::query()
            ->whereHas('book', fn (Builder $query): Builder => $query->readable())
            ->whereBetween('completed_at', [$from, $to])
            ->get(['completed_at']);

        foreach ($completed as $progress) {
            $key = $this->trendKey($progress->completed_at, $unit);
            if (isset($periods[$key])) {
                $periods[$key]['completed']++;
            }
        }

        $activeReaders = [];
        ReadingLog::query()
            ->where('source', 'ebook')
            ->whereDate('read_date', '>=', $from->toDateString())
            ->whereDate('read_date', '<=', $to->toDateString())
            ->get(['user_id', 'read_date'])
            ->each(function (ReadingLog $log) use (&$activeReaders, $unit): void {
                $key = $this->trendKey(Carbon::parse($log->read_date), $unit);
                $activeReaders[$key][$log->user_id] = true;
            });

        foreach ($activeReaders as $key => $users) {
            if (isset($periods[$key])) {
                $periods[$key]['activeReaders'] = count($users);
            }
        }

        return array_values($periods);
    }

    private function trendKey(Carbon $date, string $unit): string
    {
        return $unit === 'month' ? $date->format('Y-m') : $date->toDateString();
    }
}
