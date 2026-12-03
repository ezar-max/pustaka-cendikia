<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class LoanDueReminder extends Notification
{
    use Queueable;

    public function __construct(
        private readonly int $loanId,
        private readonly string $bookTitle,
        private readonly string $dueAt,
        private readonly string $reminderDate,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Pengingat jatuh tempo',
            'message' => "Peminjaman buku {$this->bookTitle} jatuh tempo pada {$this->dueAt}.",
            'url' => '/peminjaman',
            'loan_id' => $this->loanId,
            'reminder_date' => $this->reminderDate,
        ];
    }
}
