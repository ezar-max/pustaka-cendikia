<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfileControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_requires_authentication(): void
    {
        $this->get(route('profile.edit'))
            ->assertRedirect(route('login'));
    }

    public function test_profile_shows_empty_loan_stats_before_the_first_request(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('profile.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.totalLoans', 0)
                ->where('stats.currentLoans', 0)
                ->where('stats.returnedLoans', 0)
                ->has('recentActivity', 0)
                ->where('monthlyLoans.0.total', 0)
                ->where('monthlyLoans.5.total', 0));
    }

    public function test_profile_shows_only_the_users_database_backed_loan_activity(): void
    {
        $this->travelTo('2026-12-04 12:00:00');
        $user = User::factory()->create([
            'username' => 'Rani Contoh',
            'nis' => '12345678',
            'email' => 'rani@example.test',
        ]);
        $otherUser = User::factory()->create();

        $this->createLoan($user, Book::factory()->create(['title' => 'Buku Sedang Dipinjam']), 'PC-PROFILE-001', Loan::STATUS_BORROWED, now()->subDays(3), [
            'borrowed_at' => now()->subDays(2),
            'updated_at' => now()->subDays(2),
        ]);
        $this->createLoan($user, Book::factory()->create(['title' => 'Buku Menunggu']), 'PC-PROFILE-002', Loan::STATUS_WAITING, now());
        $this->createLoan($user, Book::factory()->create(['title' => 'Buku Dikembalikan']), 'PC-PROFILE-003', Loan::STATUS_RETURNED, now()->subMonth()->setDay(10), [
            'returned_at' => now()->subMonth()->setDay(15),
            'updated_at' => now()->subMonth()->setDay(15),
        ]);
        $this->createLoan($user, Book::factory()->create(['title' => 'Buku Lama']), 'PC-PROFILE-004', Loan::STATUS_RETURNED, now()->subMonths(7), [
            'returned_at' => now()->subMonths(7)->addDays(2),
            'updated_at' => now()->subMonths(7)->addDays(2),
        ]);
        $this->createLoan($otherUser, Book::factory()->create(['title' => 'Buku Pengguna Lain']), 'PC-PROFILE-005', Loan::STATUS_BORROWED, now());

        $this->actingAs($user)
            ->get(route('profile.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Profile/Edit')
                ->where('user.username', 'Rani Contoh')
                ->where('user.nis', '12345678')
                ->where('user.email', 'rani@example.test')
                ->where('stats.totalLoans', 4)
                ->where('stats.currentLoans', 1)
                ->where('stats.returnedLoans', 2)
                ->has('recentActivity', 4)
                ->where('recentActivity.0.action', 'Mengajukan peminjaman')
                ->where('recentActivity.0.bookTitle', 'Buku Menunggu')
                ->where('monthlyLoans.0.total', 0)
                ->where('monthlyLoans.4.total', 1)
                ->where('monthlyLoans.5.total', 2));
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function createLoan(
        User $user,
        Book $book,
        string $code,
        string $status,
        Carbon $requestedAt,
        array $attributes = [],
    ): Loan {
        $updatedAt = $attributes['updated_at'] ?? null;
        unset($attributes['updated_at']);

        $loan = $user->loans()->create([
            'code' => $code,
            'book_id' => $book->id,
            'status' => $status,
            'requested_at' => $requestedAt,
            ...$attributes,
        ]);

        if ($updatedAt !== null) {
            DB::table('loans')->where('id', $loan->id)->update(['updated_at' => $updatedAt]);
        }

        return $loan;
    }
}
