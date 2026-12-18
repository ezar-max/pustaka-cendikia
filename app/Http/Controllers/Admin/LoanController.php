<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoanFilterRequest;
use App\Http\Requests\RejectLoanRequest;
use App\Models\Loan;
use App\Notifications\LoanStatusNotification;
use App\Services\LoanService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class LoanController extends Controller
{
    public function index(LoanFilterRequest $request): Response
    {
        $filters = $request->validated();
        $loans = Loan::query()
            ->with(['book:id,title,author', 'user:id,username,nis,class_name'])
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['q'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('code', 'like', "%{$search}%")
                        ->orWhereHas('book', fn (Builder $book) => $book->where('title', 'like', "%{$search}%"))
                        ->orWhereHas('user', fn (Builder $user) => $user
                            ->where('username', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%"));
                });
            })
            ->latest('requested_at')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Loan $loan): array => [
                'id' => $loan->id,
                'code' => $loan->code,
                'user' => [
                    'username' => $loan->user->username,
                    'nis' => $loan->user->nis,
                    'className' => $loan->user->class_name,
                ],
                'book' => [
                    'title' => $loan->book->title,
                    'author' => $loan->book->author,
                ],
                'status' => $loan->status,
                'requestedAt' => $loan->requested_at?->toIso8601String(),
                'pickupDeadline' => $loan->pickup_deadline?->toIso8601String(),
                'dueAt' => $loan->due_at?->toIso8601String(),
                'returnedAt' => $loan->returned_at?->toIso8601String(),
                'fineAmount' => $loan->fine_amount,
                'finePaidAt' => $loan->fine_paid_at?->toIso8601String(),
                'adminNote' => $loan->admin_note,
            ]);

        return Inertia::render('Admin/Loans/Index', [
            'loans' => $loans,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
        ]);
    }

    public function approve(Loan $loan, LoanService $loans): RedirectResponse
    {
        $loans->approve($loan, request()->user());
        $loan->user->notify(new LoanStatusNotification(
            'Peminjaman disetujui',
            "Pengajuan {$loan->code} telah disetujui. Silakan ambil buku sebelum batas waktu.",
            $loan->id,
        ));

        return back()->with('success', 'Pengajuan peminjaman berhasil disetujui.');
    }

    public function reject(RejectLoanRequest $request, Loan $loan, LoanService $loans): RedirectResponse
    {
        $loans->reject($loan, $request->validated('admin_note'));
        $loan->user->notify(new LoanStatusNotification(
            'Peminjaman ditolak',
            "Pengajuan {$loan->code} ditolak.",
            $loan->id,
        ));

        return back()->with('success', 'Pengajuan peminjaman berhasil ditolak.');
    }

    public function markPickedUp(Loan $loan, LoanService $loans): RedirectResponse
    {
        $loans->markPickedUp($loan);
        $loan->user->notify(new LoanStatusNotification(
            'Buku telah diambil',
            "Peminjaman {$loan->code} telah dicatat sebagai buku yang diambil.",
            $loan->id,
        ));

        return back()->with('success', 'Buku berhasil dicatat telah diambil.');
    }

    public function returnBook(Loan $loan, LoanService $loans): RedirectResponse
    {
        $loans->returnBook($loan);
        $loan->user->notify(new LoanStatusNotification(
            'Buku telah dikembalikan',
            "Pengembalian untuk peminjaman {$loan->code} telah dicatat.",
            $loan->id,
        ));

        return back()->with('success', 'Pengembalian buku berhasil dicatat.');
    }

    public function markFinePaid(Loan $loan, LoanService $loans): RedirectResponse
    {
        $loans->markFinePaid($loan);

        return back()->with('success', 'Pembayaran denda berhasil dicatat.');
    }
}
