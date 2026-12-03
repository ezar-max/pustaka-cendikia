<?php

namespace App\Console\Commands;

use App\Models\Loan;
use App\Notifications\LoanDueReminder as LoanDueReminderNotification;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('app:send-loan-reminders')]
#[Description('Create database reminders for loans due tomorrow or already overdue')]
class SendLoanReminders extends Command
{
    public function handle(): int
    {
        $reminderDate = today()->toDateString();
        $count = 0;

        Loan::query()
            ->with(['user', 'book:id,title'])
            ->where('status', Loan::STATUS_BORROWED)
            ->whereNotNull('due_at')
            ->whereDate('due_at', '<=', today()->addDay())
            ->chunkById(100, function ($loans) use ($reminderDate, &$count): void {
                foreach ($loans as $loan) {
                    $alreadySent = $loan->user->notifications()
                        ->where('type', LoanDueReminderNotification::class)
                        ->where('data->loan_id', $loan->id)
                        ->where('data->reminder_date', $reminderDate)
                        ->exists();

                    if ($alreadySent) {
                        continue;
                    }

                    $loan->user->notify(new LoanDueReminderNotification(
                        $loan->id,
                        $loan->book->title,
                        $loan->due_at->format('d-m-Y'),
                        $reminderDate,
                    ));
                    $count++;
                }
            });

        $this->info("{$count} pengingat peminjaman dibuat.");

        return self::SUCCESS;
    }
}
