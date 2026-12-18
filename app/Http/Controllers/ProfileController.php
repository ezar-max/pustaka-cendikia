<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfilePasswordRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Models\ReadingLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $progress = $user->readingProgress()
            ->whereHas('book', fn (Builder $query): Builder => $query->readable())
            ->with('book:id,title')
            ->latest('last_read_at')
            ->get();

        return Inertia::render('Profile/Edit', [
            'user' => [
                'username' => $user->username,
                'email' => $user->email,
                'nis' => $user->nis,
                'className' => $user->class_name,
                'role' => $user->role,
                'isActive' => $user->is_active,
            ],
            'stats' => [
                'totalBooks' => $progress->count(),
                'currentlyReading' => $progress->whereNull('completed_at')->count(),
                'completedBooks' => $progress->whereNotNull('completed_at')->count(),
            ],
            'recentActivity' => $progress->take(5)
                ->map(fn ($item): array => [
                    'id' => $item->id,
                    'action' => $item->completed_at ? 'Menyelesaikan bacaan' : 'Sedang membaca',
                    'bookTitle' => $item->book->title,
                    'date' => ($item->completed_at ?? $item->last_read_at)?->toIso8601String(),
                    'tone' => $item->completed_at ? 'success' : 'primary',
                ])
                ->values(),
            'monthlyReading' => $this->monthlyReadingCounts($user),
        ]);
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function updatePassword(UpdateProfilePasswordRequest $request): RedirectResponse
    {
        $request->user()->update([
            'password' => Hash::make($request->validated('password')),
            'must_change_password' => false,
        ]);

        return back()->with('success', 'Kata sandi berhasil diperbarui.');
    }

    /**
     * @return array<int, array{month: string, total: int}>
     */
    private function monthlyReadingCounts(User $user): array
    {
        $months = collect(range(5, 0))
            ->map(fn (int $offset): Carbon => now()->subMonths($offset)->startOfMonth());
        $selects = [];
        $bindings = [];

        foreach ($months as $index => $month) {
            $selects[] = 'COALESCE(SUM(CASE WHEN read_date >= ? AND read_date < ? THEN 1 ELSE 0 END), 0) AS month_'.$index;
            $bindings[] = $month;
            $bindings[] = $month->copy()->addMonth();
        }

        $counts = ReadingLog::query()
            ->where('user_id', $user->id)
            ->where('source', 'ebook')
            ->where('read_date', '>=', $months->first())
            ->where('read_date', '<', $months->last()->copy()->addMonth())
            ->selectRaw(implode(', ', $selects), $bindings)
            ->first();

        return $months
            ->map(fn (Carbon $month, int $index): array => [
                'month' => $month->locale('id')->translatedFormat('M'),
                'total' => (int) ($counts?->getAttribute('month_'.$index) ?? 0),
            ])
            ->all();
    }
}
