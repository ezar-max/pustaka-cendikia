<?php

namespace App\Console\Commands;

use App\Models\Loan;
use App\Services\LoanService;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('app:cancel-expired-pickups')]
#[Description('Cancel approved loans whose pickup deadline has passed')]
class CancelExpiredPickups extends Command
{
    public function handle(LoanService $loans): int
    {
        $cancelled = 0;

        Loan::query()
            ->where('status', Loan::STATUS_APPROVED)
            ->whereNotNull('pickup_deadline')
            ->where('pickup_deadline', '<', now())
            ->select('id')
            ->orderBy('id')
            ->chunkById(100, function ($expiredLoans) use ($loans, &$cancelled): void {
                foreach ($expiredLoans as $expiredLoan) {
                    if ($loans->expirePickup($expiredLoan->id)) {
                        $cancelled++;
                    }
                }
            });

        $this->info("Cancelled {$cancelled} expired pickup(s).");

        return self::SUCCESS;
    }
}
