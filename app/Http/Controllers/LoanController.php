<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoanFilterRequest;
use App\Http\Requests\StoreLoanRequest;
use App\Models\Book;
use App\Models\Loan;
use App\Models\Setting;
use App\Services\LoanService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class LoanController extends Controller
{
    public function index(LoanFilterRequest $request): Response
    {
        return $this->renderLoans($request, false);
    }

    public function history(LoanFilterRequest $request): Response
    {
        return $this->renderLoans($request, true);
    }

    public function store(StoreLoanRequest $request, LoanService $loans): RedirectResponse
    {
        $book = Book::query()->findOrFail($request->integer('book_id'));
        $loans->request($request->user(), $book);

        return redirect()->route('loans.index')->with('success', 'Pengajuan peminjaman berhasil dikirim.');
    }

    public function cancel(Loan $loan, LoanService $loans): RedirectResponse
    {
        $loan = request()->user()->loans()->findOrFail($loan->id);
        $loans->cancel($loan);

        return back()->with('success', 'Peminjaman berhasil dibatalkan.');
    }

    public function extend(Loan $loan, LoanService $loans): RedirectResponse
    {
        $loan = request()->user()->loans()->findOrFail($loan->id);
        $loans->extend($loan);

        return back()->with('success', 'Masa peminjaman berhasil diperpanjang.');
    }

    private function renderLoans(LoanFilterRequest $request, bool $history): Response
    {
        $filters = $request->validated();
        $statuses = $history
            ? [Loan::STATUS_REJECTED, Loan::STATUS_CANCELLED, Loan::STATUS_RETURNED]
            : [Loan::STATUS_WAITING, Loan::STATUS_APPROVED, Loan::STATUS_BORROWED];

        $loans = $request->user()->loans()
            ->with('book:id,title,author,type')
            ->whereIn('status', $statuses)
            ->when($filters['q'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('code', 'like', "%{$search}%")
                        ->orWhereHas('book', fn (Builder $book) => $book->where('title', 'like', "%{$search}%"));
                });
            })
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->latest('requested_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Loan $loan): array => $this->presentLoan($loan));

        return Inertia::render('Loans/Index', [
            'loans' => $loans,
            'history' => $history,
            'maxExtensions' => $this->setting('max_extend', 1),
            'filters' => [
                'q' => $filters['q'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function presentLoan(Loan $loan): array
    {
        return [
            'id' => $loan->id,
            'code' => $loan->code,
            'book' => [
                'title' => $loan->book->title,
                'author' => $loan->book->author,
                'type' => $loan->book->type,
            ],
            'status' => $loan->status,
            'requestedAt' => $loan->requested_at?->toIso8601String(),
            'pickupDeadline' => $loan->pickup_deadline?->toIso8601String(),
            'borrowedAt' => $loan->borrowed_at?->toIso8601String(),
            'dueAt' => $loan->due_at?->toIso8601String(),
            'returnedAt' => $loan->returned_at?->toIso8601String(),
            'extendedCount' => $loan->extended_count,
            'fineAmount' => $loan->fine_amount,
            'finePaidAt' => $loan->fine_paid_at?->toIso8601String(),
            'adminNote' => $loan->admin_note,
        ];
    }

    private function setting(string $key, int $default): int
    {
        $value = Setting::query()->where('key', $key)->value('value');

        return is_numeric($value) ? max(0, (int) $value) : $default;
    }
}
