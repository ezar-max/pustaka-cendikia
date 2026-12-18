<?php

namespace App\Services;

use App\Models\Book;
use App\Models\Loan;
use App\Models\ReadingLog;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoanService
{
    public function request(User $user, Book $book): Loan
    {
        return DB::transaction(function () use ($user, $book): Loan {
            $book = Book::query()->lockForUpdate()->findOrFail($book->id);
            $user = User::query()->lockForUpdate()->findOrFail($user->id);

            if (! $book->is_active || $book->type !== 'fisik') {
                throw ValidationException::withMessages([
                    'book_id' => 'Peminjaman hanya tersedia untuk buku fisik yang aktif.',
                ]);
            }

            if ((int) $book->stock_available < 1) {
                throw ValidationException::withMessages([
                    'book_id' => 'Stok buku sedang tidak tersedia.',
                ]);
            }

            $activeStatuses = [
                Loan::STATUS_WAITING,
                Loan::STATUS_APPROVED,
                Loan::STATUS_BORROWED,
            ];
            $hasActiveLoanForBook = $user->loans()
                ->where('book_id', $book->id)
                ->whereIn('status', $activeStatuses)
                ->exists();

            if ($hasActiveLoanForBook) {
                throw ValidationException::withMessages([
                    'book_id' => 'Kamu sudah memiliki pengajuan atau peminjaman aktif untuk buku ini.',
                ]);
            }

            $hasOverdueLoan = $user->loans()
                ->where('status', Loan::STATUS_BORROWED)
                ->where('due_at', '<', now())
                ->exists();

            if ($hasOverdueLoan) {
                throw ValidationException::withMessages([
                    'book_id' => 'Selesaikan peminjaman yang terlambat sebelum mengajukan peminjaman baru.',
                ]);
            }

            $activeLoanCount = $user->loans()
                ->whereIn('status', $activeStatuses)
                ->count();

            if ($activeLoanCount >= $this->setting('max_loans', 3)) {
                throw ValidationException::withMessages([
                    'book_id' => 'Batas jumlah peminjaman aktif telah tercapai.',
                ]);
            }

            return $user->loans()->create([
                'code' => 'PC-'.Str::upper(Str::random(12)),
                'book_id' => $book->id,
                'status' => Loan::STATUS_WAITING,
                'requested_at' => now(),
            ]);
        });
    }

    public function approve(Loan $loan, User $staff): void
    {
        $this->withLockedLoan($loan->id, function (Loan $loan, Book $book) use ($staff): void {
            $this->ensureStatus($loan, Loan::STATUS_WAITING, 'Hanya pengajuan yang menunggu yang dapat disetujui.');

            if (! $book->is_active || $book->type !== 'fisik' || (int) $book->stock_available < 1) {
                throw ValidationException::withMessages([
                    'loan' => 'Stok buku fisik yang aktif tidak tersedia.',
                ]);
            }

            $now = now();
            $book->decrement('stock_available');
            $loan->update([
                'status' => Loan::STATUS_APPROVED,
                'approved_at' => $now,
                'approved_by' => $staff->id,
                'pickup_deadline' => $now->copy()->addDays($this->setting('pickup_days', 2)),
            ]);
        });
    }

    public function reject(Loan $loan, ?string $staffNote): void
    {
        $this->withLockedLoan($loan->id, function (Loan $loan) use ($staffNote): void {
            $this->ensureStatus($loan, Loan::STATUS_WAITING, 'Hanya pengajuan yang menunggu yang dapat ditolak.');

            $loan->update([
                'status' => Loan::STATUS_REJECTED,
                'admin_note' => $staffNote,
            ]);
        });
    }

    public function markPickedUp(Loan $loan): void
    {
        $this->withLockedLoan($loan->id, function (Loan $loan): void {
            $this->ensureStatus($loan, Loan::STATUS_APPROVED, 'Peminjaman ini belum disetujui untuk diambil.');

            if ($loan->pickup_deadline === null || $loan->pickup_deadline->isPast()) {
                throw ValidationException::withMessages([
                    'loan' => 'Batas waktu pengambilan buku telah berakhir.',
                ]);
            }

            $now = now();
            $loan->update([
                'status' => Loan::STATUS_BORROWED,
                'borrowed_at' => $now,
                'due_at' => $now->copy()->addDays($this->setting('loan_days', 7)),
            ]);

            ReadingLog::query()->insertOrIgnore([
                'user_id' => $loan->user_id,
                'book_id' => $loan->book_id,
                'source' => 'fisik',
                'read_date' => today()->toDateString(),
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        });
    }

    public function returnBook(Loan $loan): void
    {
        $this->withLockedLoan($loan->id, function (Loan $loan, Book $book): void {
            $this->ensureStatus($loan, Loan::STATUS_BORROWED, 'Hanya buku yang sedang dipinjam dapat dikembalikan.');

            if ($loan->due_at === null) {
                throw ValidationException::withMessages([
                    'loan' => 'Tanggal jatuh tempo peminjaman tidak tersedia.',
                ]);
            }

            $today = today();
            $dueDate = $loan->due_at->copy()->startOfDay();
            $lateDays = $dueDate->lt($today) ? (int) $dueDate->diffInDays($today) : 0;
            $fine = $lateDays * $this->setting('fine_per_day', 1000);

            $book->stock_available = min((int) $book->stock_total, (int) $book->stock_available + 1);
            $book->save();
            $loan->update([
                'status' => Loan::STATUS_RETURNED,
                'returned_at' => now(),
                'fine_amount' => $fine,
            ]);
        });
    }

    public function cancel(Loan $loan): void
    {
        $this->withLockedLoan($loan->id, function (Loan $loan, Book $book): void {
            if (! in_array($loan->status, [Loan::STATUS_WAITING, Loan::STATUS_APPROVED], true)) {
                throw ValidationException::withMessages([
                    'loan' => 'Peminjaman ini tidak dapat dibatalkan.',
                ]);
            }

            if ($loan->status === Loan::STATUS_APPROVED) {
                $book->stock_available = min((int) $book->stock_total, (int) $book->stock_available + 1);
                $book->save();
            }

            $loan->update(['status' => Loan::STATUS_CANCELLED]);
        });
    }

    public function extend(Loan $loan): void
    {
        $this->withLockedLoan($loan->id, function (Loan $loan): void {
            $this->ensureStatus($loan, Loan::STATUS_BORROWED, 'Hanya peminjaman aktif yang dapat diperpanjang.');

            if ($loan->due_at === null || $loan->due_at->isPast()) {
                throw ValidationException::withMessages([
                    'loan' => 'Peminjaman yang telah terlambat tidak dapat diperpanjang.',
                ]);
            }

            if ($loan->extended_count >= $this->setting('max_extend', 1)) {
                throw ValidationException::withMessages([
                    'loan' => 'Batas perpanjangan peminjaman telah tercapai.',
                ]);
            }

            $hasWaitingRequest = Loan::query()
                ->where('book_id', $loan->book_id)
                ->where('status', Loan::STATUS_WAITING)
                ->where('user_id', '!=', $loan->user_id)
                ->exists();

            if ($hasWaitingRequest) {
                throw ValidationException::withMessages([
                    'loan' => 'Buku sedang ditunggu anggota lain dan tidak dapat diperpanjang.',
                ]);
            }

            $loan->update([
                'due_at' => $loan->due_at->copy()->addDays($this->setting('loan_days', 7)),
                'extended_count' => $loan->extended_count + 1,
            ]);
        });
    }

    public function markFinePaid(Loan $loan): void
    {
        $this->withLockedLoan($loan->id, function (Loan $loan): void {
            if ($loan->status !== Loan::STATUS_RETURNED || $loan->fine_amount < 1 || $loan->fine_paid_at !== null) {
                throw ValidationException::withMessages([
                    'loan' => 'Denda ini tidak dapat ditandai sebagai lunas.',
                ]);
            }

            $loan->update(['fine_paid_at' => now()]);
        });
    }

    public function expirePickup(int $loanId): bool
    {
        return $this->withLockedLoan($loanId, function (Loan $loan, Book $book): bool {
            if (
                $loan->status !== Loan::STATUS_APPROVED
                || $loan->pickup_deadline === null
                || ! $loan->pickup_deadline->isPast()
            ) {
                return false;
            }

            $book->stock_available = min((int) $book->stock_total, (int) $book->stock_available + 1);
            $book->save();
            $loan->update([
                'status' => Loan::STATUS_CANCELLED,
                'admin_note' => 'Dibatalkan otomatis karena melewati batas waktu pengambilan.',
            ]);

            return true;
        });
    }

    private function withLockedLoan(int $loanId, callable $callback): mixed
    {
        return DB::transaction(function () use ($loanId, $callback): mixed {
            $snapshot = Loan::query()->findOrFail($loanId);
            $book = Book::query()->lockForUpdate()->findOrFail($snapshot->book_id);
            $loan = Loan::query()->lockForUpdate()->findOrFail($loanId);

            return $callback($loan, $book);
        });
    }

    private function ensureStatus(Loan $loan, string $status, string $message): void
    {
        if ($loan->status !== $status) {
            throw ValidationException::withMessages(['loan' => $message]);
        }
    }

    private function setting(string $key, int $default): int
    {
        $value = Setting::query()->where('key', $key)->value('value');

        return is_numeric($value) ? max(0, (int) $value) : $default;
    }
}
