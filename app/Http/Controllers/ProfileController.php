<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfilePasswordRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Models\Loan;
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
        $user->loadCount([
            'loans',
            'loans as current_loans_count' => static fn (Builder $query): Builder => $query
                ->where('status', Loan::STATUS_BORROWED),
            'loans as returned_loans_count' => static fn (Builder $query): Builder => $query
                ->where('status', Loan::STATUS_RETURNED),
        ]);

        $recentLoans = $user->loans()
            ->with('book:id,title')
            ->latest('updated_at')
            ->limit(5)
            ->get([
                'id',
                'book_id',
                'status',
                'requested_at',
                'approved_at',
                'borrowed_at',
                'returned_at',
                'updated_at',
            ]);

        return Inertia::render('Profile/Edit', [
            'user' => [
                'username' => $user->username,
                'email' => $user->email,
                'nis' => $user->nis,
                'role' => $user->role,
                'isActive' => $user->is_active,
            ],
            'stats' => [
                'totalLoans' => $user->loans_count,
                'currentLoans' => $user->current_loans_count,
                'returnedLoans' => $user->returned_loans_count,
            ],
            'recentActivity' => $recentLoans
                ->map(fn (Loan $loan): array => $this->presentActivity($loan))
                ->all(),
            'monthlyLoans' => $this->monthlyLoanCounts($user),
        ]);
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function updatePassword(UpdateProfilePasswordRequest $request): RedirectResponse
    {
        $request->user()->update(['password' => Hash::make($request->validated('password'))]);

        return back()->with('success', 'Kata sandi berhasil diperbarui.');
    }

    /**
     * @return array{id: int, action: string, bookTitle: string, date: ?string, tone: string}
     */
    private function presentActivity(Loan $loan): array
    {
        $activity = match ($loan->status) {
            Loan::STATUS_RETURNED => [
                'action' => 'Mengembalikan buku',
                'date' => $loan->returned_at ?? $loan->updated_at,
                'tone' => 'success',
            ],
            Loan::STATUS_BORROWED => [
                'action' => 'Meminjam buku',
                'date' => $loan->borrowed_at ?? $loan->updated_at,
                'tone' => 'primary',
            ],
            Loan::STATUS_APPROVED => [
                'action' => 'Pengajuan disetujui',
                'date' => $loan->approved_at ?? $loan->updated_at,
                'tone' => 'primary',
            ],
            Loan::STATUS_REJECTED => [
                'action' => 'Pengajuan ditolak',
                'date' => $loan->updated_at,
                'tone' => 'danger',
            ],
            Loan::STATUS_CANCELLED => [
                'action' => 'Peminjaman dibatalkan',
                'date' => $loan->updated_at,
                'tone' => 'muted',
            ],
            Loan::STATUS_WAITING => [
                'action' => 'Mengajukan peminjaman',
                'date' => $loan->requested_at ?? $loan->updated_at,
                'tone' => 'warning',
            ],
            default => [
                'action' => 'Status peminjaman tidak dikenali',
                'date' => $loan->updated_at,
                'tone' => 'danger',
            ],
        };

        return [
            'id' => $loan->id,
            'action' => $activity['action'],
            'bookTitle' => $loan->book->title,
            'date' => $activity['date']?->toIso8601String(),
            'tone' => $activity['tone'],
        ];
    }

    /**
     * @return array<int, array{month: string, total: int}>
     */
    private function monthlyLoanCounts(User $user): array
    {
        $months = collect(range(5, 0))
            ->map(fn (int $offset): Carbon => now()->subMonths($offset)->startOfMonth());
        $selects = [];
        $bindings = [];

        foreach ($months as $index => $month) {
            $selects[] = 'COALESCE(SUM(CASE WHEN requested_at >= ? AND requested_at < ? THEN 1 ELSE 0 END), 0) AS month_'.$index;
            $bindings[] = $month;
            $bindings[] = $month->copy()->addMonth();
        }

        $counts = $user->loans()
            ->where('requested_at', '>=', $months->first())
            ->where('requested_at', '<', $months->last()->copy()->addMonth())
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
