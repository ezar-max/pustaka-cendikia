<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Loan;
use App\Models\Message;
use App\Models\ReadingLog;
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
        $trendStart = $today->copy()->subDays(6);
        $monthStart = $today->copy()->startOfMonth();
        $monthEnd = $today->copy()->endOfMonth();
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

        $recentLoans = Loan::query()
            ->with(['user:id,username,nis', 'book:id,title'])
            ->orderByDesc('requested_at')
            ->orderByDesc('id')
            ->limit(5)
            ->get(['id', 'user_id', 'book_id', 'status', 'requested_at', 'borrowed_at', 'due_at'])
            ->map(fn (Loan $loan): array => [
                'id' => $loan->id,
                'member' => $loan->user->username,
                'nis' => $loan->user->nis,
                'title' => $loan->book->title,
                'loanedAt' => ($loan->borrowed_at ?? $loan->requested_at)->toDateString(),
                'dueAt' => $loan->due_at?->toDateString(),
                'status' => $loan->status,
                'isOverdue' => $loan->status === Loan::STATUS_BORROWED && $loan->due_at?->isPast() === true,
            ]);

        $recentMessages = Message::query()
            ->with('sender:id,username')
            ->whereHas('sender', fn (Builder $query) => $query->where('role', 'pengguna'))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(3)
            ->get(['id', 'sender_id', 'body', 'created_at'])
            ->map(fn (Message $message): array => [
                'id' => $message->id,
                'sender' => $message->sender->username,
                'body' => $message->body,
                'createdAt' => $message->created_at?->toIso8601String(),
            ]);

        $physicalTitles = Book::query()->where('is_active', true)->where('type', 'fisik')->count();
        $ebookTitles = Book::query()->where('is_active', true)->where('type', 'ebook')->count();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'physicalTitles' => $physicalTitles,
                'ebookTitles' => $ebookTitles,
                'totalBooks' => $physicalTitles + $ebookTitles,
                'members' => User::query()->where('role', 'pengguna')->where('is_active', true)->count(),
                'borrowed' => Loan::query()->where('status', Loan::STATUS_BORROWED)->count(),
                'overdue' => Loan::query()->where('status', Loan::STATUS_BORROWED)->where('due_at', '<', now())->count(),
                'waiting' => Loan::query()->where('status', Loan::STATUS_WAITING)->count(),
                'monthlyLoans' => Loan::query()->whereBetween('requested_at', [$monthStart, $monthEnd])->count(),
                'unreadMessages' => Message::query()
                    ->whereNull('read_at')
                    ->whereHas('sender', fn (Builder $query) => $query->where('role', 'pengguna'))
                    ->count(),
            ],
            'trend' => $trend,
            'popularBooks' => $popularBooks,
            'recentLoans' => $recentLoans,
            'recentMessages' => $recentMessages,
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
