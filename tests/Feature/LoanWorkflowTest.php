<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Loan;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\LoanStatusNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class LoanWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_request_a_physical_book_and_active_loan_limit_is_enforced(): void
    {
        Setting::create(['key' => 'max_loans', 'value' => '1']);
        $user = User::factory()->create();
        $firstBook = Book::factory()->create();
        $secondBook = Book::factory()->create();

        $this->actingAs($user)
            ->post('/peminjaman', ['book_id' => $firstBook->id])
            ->assertRedirect(route('loans.index'));

        $this->post('/peminjaman', ['book_id' => $secondBook->id])
            ->assertSessionHasErrors('book_id');

        $this->assertDatabaseCount('loans', 1);
        $this->assertDatabaseHas('loans', [
            'user_id' => $user->id,
            'book_id' => $firstBook->id,
            'status' => Loan::STATUS_WAITING,
        ]);
    }

    public function test_user_with_an_overdue_loan_cannot_submit_another_request(): void
    {
        $user = User::factory()->create();
        $book = Book::factory()->create();
        $this->createLoan($user, $book, [
            'status' => Loan::STATUS_BORROWED,
            'due_at' => now()->subDay(),
        ]);

        $this->actingAs($user)
            ->from('/dashboard')
            ->post('/peminjaman', ['book_id' => Book::factory()->create()->id])
            ->assertRedirect('/dashboard')
            ->assertSessionHasErrors('book_id');

        $this->assertDatabaseCount('loans', 1);
    }

    public function test_admin_approval_pickup_and_return_update_stock_and_daily_reading_log(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $book = Book::factory()->create(['stock_total' => 2, 'stock_available' => 2]);
        $loan = $this->createLoan($user, $book);

        $this->actingAs($admin)
            ->post("/admin/peminjaman/{$loan->id}/setujui")
            ->assertRedirect();

        $this->assertSame(1, $book->fresh()->stock_available);
        $this->assertDatabaseHas('loans', [
            'id' => $loan->id,
            'status' => Loan::STATUS_APPROVED,
            'approved_by' => $admin->id,
        ]);
        $this->assertSame(1, $user->notifications()->where('type', LoanStatusNotification::class)->count());

        $this->post("/admin/peminjaman/{$loan->id}/diambil")->assertRedirect();

        $this->assertDatabaseHas('loans', [
            'id' => $loan->id,
            'status' => Loan::STATUS_BORROWED,
        ]);
        $this->assertDatabaseHas('reading_logs', [
            'user_id' => $user->id,
            'book_id' => $book->id,
            'source' => 'fisik',
            'read_date' => today()->toDateString(),
        ]);

        $this->travelTo(now()->addDays(10));
        $this->post("/admin/peminjaman/{$loan->id}/kembalikan")->assertRedirect();

        $this->assertSame(2, $book->fresh()->stock_available);
        $this->assertSame(3000, $loan->fresh()->fine_amount);
        $this->assertSame(Loan::STATUS_RETURNED, $loan->fresh()->status);

        $this->post("/admin/peminjaman/{$loan->id}/denda-lunas")->assertRedirect();
        $this->assertNotNull($loan->fresh()->fine_paid_at);
    }

    public function test_user_can_cancel_an_approved_loan_and_stock_is_restored_once(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $book = Book::factory()->create(['stock_total' => 1, 'stock_available' => 1]);
        $loan = $this->createLoan($user, $book);

        $this->actingAs($admin)->post("/admin/peminjaman/{$loan->id}/setujui")->assertRedirect();
        $this->actingAs($user)->post("/peminjaman/{$loan->id}/batal")->assertRedirect();

        $this->assertSame(1, $book->fresh()->stock_available);
        $this->assertSame(Loan::STATUS_CANCELLED, $loan->fresh()->status);

        $this->from('/peminjaman')
            ->post("/peminjaman/{$loan->id}/batal")
            ->assertRedirect('/peminjaman')
            ->assertSessionHasErrors('loan');
        $this->assertSame(1, $book->fresh()->stock_available);
    }

    public function test_active_loan_can_only_be_extended_up_to_the_configured_limit(): void
    {
        $this->travelTo(now()->startOfDay());
        $user = User::factory()->create();
        $book = Book::factory()->create();
        $loan = $this->createLoan($user, $book, [
            'status' => Loan::STATUS_BORROWED,
            'due_at' => now()->addDays(2),
        ]);

        $this->actingAs($user)->post("/peminjaman/{$loan->id}/perpanjang")->assertRedirect();
        $this->assertSame(1, $loan->fresh()->extended_count);
        $this->assertSame(now()->addDays(9)->toDateTimeString(), $loan->fresh()->due_at->toDateTimeString());

        $this->post("/peminjaman/{$loan->id}/perpanjang")
            ->assertSessionHasErrors('loan');
        $this->assertSame(1, $loan->fresh()->extended_count);
    }

    public function test_expired_pickup_is_cancelled_and_stock_is_released_by_scheduled_command(): void
    {
        $user = User::factory()->create();
        $book = Book::factory()->create(['stock_total' => 1, 'stock_available' => 0]);
        $loan = $this->createLoan($user, $book, [
            'status' => Loan::STATUS_APPROVED,
            'pickup_deadline' => now()->subMinute(),
        ]);

        $this->artisan('app:cancel-expired-pickups')
            ->expectsOutput('Cancelled 1 expired pickup(s).')
            ->assertSuccessful();

        $this->assertSame(Loan::STATUS_CANCELLED, $loan->fresh()->status);
        $this->assertSame(1, $book->fresh()->stock_available);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function createLoan(User $user, Book $book, array $attributes = []): Loan
    {
        return $user->loans()->create([
            'code' => 'PC-'.Str::upper(Str::random(10)),
            'book_id' => $book->id,
            'status' => Loan::STATUS_WAITING,
            'requested_at' => now(),
            ...$attributes,
        ]);
    }
}
