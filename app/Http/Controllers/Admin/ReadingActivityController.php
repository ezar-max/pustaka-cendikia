<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReadingProgress;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReadingActivityController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'status' => ['nullable', 'in:all,currently_reading,completed'],
        ]);
        $status = $filters['status'] ?? 'all';

        $activities = ReadingProgress::query()
            ->with([
                'user:id,username,nis',
                'book:id,title,author,category_id,page_count',
                'book.category:id,name',
            ])
            ->whereHas('book', fn (Builder $query): Builder => $query->readable())
            ->when($status === 'currently_reading', fn (Builder $query): Builder => $query->whereNull('completed_at'))
            ->when($status === 'completed', fn (Builder $query): Builder => $query->whereNotNull('completed_at'))
            ->when($filters['q'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->whereHas('user', fn (Builder $userQuery): Builder => $userQuery
                        ->where('username', 'like', "%{$search}%")
                        ->orWhere('nis', 'like', "%{$search}%"))
                        ->orWhereHas('book', fn (Builder $bookQuery): Builder => $bookQuery
                            ->where('title', 'like', "%{$search}%")
                            ->orWhere('author', 'like', "%{$search}%"));
                });
            })
            ->latest('last_read_at')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (ReadingProgress $progress): array => [
                'id' => $progress->id,
                'username' => $progress->user->username,
                'nis' => $progress->user->nis,
                'title' => $progress->book->title,
                'author' => $progress->book->author,
                'category' => $progress->book->category->name,
                'lastPage' => $progress->last_page,
                'pageCount' => $progress->book->page_count,
                'progressPercent' => $progress->book->page_count > 0
                    ? max(0, min(100, (int) round($progress->last_page / $progress->book->page_count * 100)))
                    : 0,
                'lastReadAt' => $progress->last_read_at?->toIso8601String(),
                'completedAt' => $progress->completed_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/ReadingActivity/Index', [
            'activities' => $activities,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'status' => $status,
            ],
        ]);
    }
}
