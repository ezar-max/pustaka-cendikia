<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Loan;
use App\Models\Message;
use App\Models\ReadingLog;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $today = today();
        $trendStart = $today->copy()->subDays(6);
        $dailyLogs = ReadingLog::query()
            ->whereDate('read_date', '>=', $trendStart->toDateString())
            ->whereDate('read_date', '<=', $today->toDateString())
            ->get(['source', 'read_date'])
            ->groupBy(fn (ReadingLog $log): string => Carbon::parse($log->read_date)->toDateString());

        $trend = [];
        for ($date = $trendStart->copy(); $date->lte($today); $date->addDay()) {
            $logs = $dailyLogs->get($date->toDateString(), collect());
            $ebook = $logs->where('source', 'ebook')->count();
            $fisik = $logs->where('source', 'fisik')->count();
            $trend[] = [
                'date' => $date->format('D d M'),
                'ebook' => $ebook,
                'fisik' => $fisik,
                'total' => $ebook + $fisik,
            ];
        }

        $popularBooks = Book::query()
            ->with('category:id,name')
            ->withCount('readingLogs')
            ->where('is_active', true)
            ->orderByDesc('reading_logs_count')
            ->limit(10)
            ->get()
            ->map(fn (Book $book): array => [
                'title' => $book->title,
                'category' => $book->category->name,
                'type' => $book->type,
                'reads' => $book->reading_logs_count,
            ]);

        $popularCategories = DB::table('reading_logs')
            ->join('books', 'books.id', '=', 'reading_logs.book_id')
            ->join('categories', 'categories.id', '=', 'books.category_id')
            ->select('categories.name')
            ->selectRaw('COUNT(*) as reads')
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('reads')
            ->limit(5)
            ->get();

        $activeMembers = DB::table('reading_logs')
            ->join('users', 'users.id', '=', 'reading_logs.user_id')
            ->where('users.role', 'pengguna')
            ->select('users.username')
            ->selectRaw('COUNT(*) as reads')
            ->groupBy('users.id', 'users.username')
            ->orderByDesc('reads')
            ->limit(5)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'physicalTitles' => Book::query()->where('is_active', true)->where('type', 'fisik')->count(),
                'ebookTitles' => Book::query()->where('is_active', true)->where('type', 'ebook')->count(),
                'members' => User::query()->where('role', 'pengguna')->where('is_active', true)->count(),
                'borrowed' => Loan::query()->where('status', Loan::STATUS_BORROWED)->count(),
                'overdue' => Loan::query()->where('status', Loan::STATUS_BORROWED)->where('due_at', '<', now())->count(),
                'waiting' => Loan::query()->where('status', Loan::STATUS_WAITING)->count(),
                'unreadMessages' => Message::query()
                    ->whereNull('read_at')
                    ->whereHas('sender', fn ($query) => $query->where('role', 'pengguna'))
                    ->count(),
            ],
            'trend' => $trend,
            'popularBooks' => $popularBooks,
            'popularCategories' => $popularCategories,
            'activeMembers' => $activeMembers,
            'lowStock' => Book::query()
                ->where('is_active', true)
                ->where('type', 'fisik')
                ->where('stock_available', '<=', 2)
                ->orderBy('stock_available')
                ->limit(8)
                ->get(['id', 'title', 'stock_available']),
        ]);
    }
}
