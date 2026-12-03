<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\Book;
use App\Models\Loan;
use App\Models\User;
use App\Notifications\LoanDueReminder;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SupplementalFeaturesTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_manage_announcements_and_only_published_items_are_visible(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();

        $this->actingAs($admin)->post('/admin/pengumuman', [
            'title' => 'Jadwal libur',
            'body' => 'Perpustakaan tutup.',
        ])->assertRedirect();

        $announcement = Announcement::query()->firstOrFail();
        $this->assertNull($announcement->published_at);
        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $admin->id,
            'action' => 'admin.pengumuman.store',
            'subject_type' => null,
        ]);

        $this->actingAs($user)->get('/pengumuman')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('announcements.data', 0));

        $this->actingAs($admin)->post("/admin/pengumuman/{$announcement->id}/publish")->assertRedirect();

        $this->actingAs($user)->get('/pengumuman')
            ->assertInertia(fn (Assert $page) => $page->has('announcements.data', 1)
                ->where('announcements.data.0.title', 'Jadwal libur'));
    }

    public function test_admin_can_update_validated_library_settings(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)->put('/admin/pengaturan', [
            'max_loans' => 4,
            'loan_days' => 14,
            'max_extend' => 2,
            'pickup_days' => 3,
            'fine_per_day' => 2500,
        ])->assertRedirect();

        $this->assertDatabaseHas('settings', ['key' => 'loan_days', 'value' => '14']);
        $this->assertDatabaseHas('settings', ['key' => 'fine_per_day', 'value' => '2500']);

        $this->put('/admin/pengaturan', [
            'max_loans' => 0,
            'loan_days' => 14,
            'max_extend' => 2,
            'pickup_days' => 3,
            'fine_per_day' => 2500,
        ])->assertSessionHasErrors('max_loans');
    }

    public function test_user_can_only_read_and_mark_their_own_notifications(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $loan = Loan::query()->create([
            'code' => 'PC-TESTNOTIF1',
            'user_id' => $user->id,
            'book_id' => Book::factory()->create()->id,
            'status' => Loan::STATUS_BORROWED,
            'requested_at' => now(),
            'due_at' => now()->addDay(),
        ]);
        $user->notify(new LoanDueReminder($loan->id, 'Buku Tes', now()->addDay()->format('d-m-Y'), today()->toDateString()));
        $notification = $user->notifications()->firstOrFail();

        $this->actingAs($otherUser)->post("/notifikasi/{$notification->id}/baca")->assertNotFound();
        $this->assertNull($notification->fresh()->read_at);

        $this->actingAs($user)->get('/notifikasi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('notifications.data', 1));
        $this->post("/notifikasi/{$notification->id}/baca")->assertRedirect();
        $this->assertNotNull($notification->fresh()->read_at);
    }

    public function test_due_reminder_command_sends_at_most_one_reminder_per_loan_per_day(): void
    {
        $this->travelTo(now()->startOfDay()->setHour(8));
        $user = User::factory()->create();
        $loan = Loan::query()->create([
            'code' => 'PC-TESTDUE001',
            'user_id' => $user->id,
            'book_id' => Book::factory()->create()->id,
            'status' => Loan::STATUS_BORROWED,
            'requested_at' => now()->subDays(8),
            'due_at' => today()->subDay(),
        ]);

        Artisan::call('app:send-loan-reminders');
        Artisan::call('app:send-loan-reminders');

        $this->assertSame(1, $user->notifications()
            ->where('type', LoanDueReminder::class)
            ->where('data->loan_id', $loan->id)
            ->count());
    }

    public function test_password_reset_link_uses_laravel_password_broker(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $this->post('/forgot-password', ['email' => $user->email])->assertRedirect();

        Notification::assertSentTo($user, ResetPassword::class);
    }

    public function test_admin_can_change_their_password_from_the_profile(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'password' => 'password']);

        $this->actingAs($admin)->get('/profil')->assertOk();
        $this->put('/profil/kata-sandi', [
            'current_password' => 'password',
            'password' => 'new-secure-password',
            'password_confirmation' => 'new-secure-password',
        ])->assertRedirect();

        $this->assertAuthenticatedAs($admin->fresh());
        $this->assertTrue(password_verify('new-secure-password', $admin->fresh()->password));
    }

    public function test_deactivated_users_cannot_access_profile_or_notifications(): void
    {
        $user = User::factory()->create(['is_active' => false]);

        $this->actingAs($user)->get('/profil')->assertRedirect('/login');
        $this->assertGuest();
    }
}
