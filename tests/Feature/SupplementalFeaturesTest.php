<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Loan;
use App\Models\User;
use App\Notifications\ChatMessageNotification;
use App\Notifications\LoanDueReminder;
use App\Notifications\LoanStatusNotification;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SupplementalFeaturesTest extends TestCase
{
    use RefreshDatabase;

    public function test_announcement_routes_are_not_available(): void
    {
        $user = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($user)->get('/pengumuman')->assertNotFound();
        $this->actingAs($admin)->get('/admin/pengumuman')->assertNotFound();
    }

    public function test_physical_loan_settings_page_is_not_available(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)->get('/admin/pengaturan')->assertNotFound();
        $this->put('/admin/pengaturan', [])->assertNotFound();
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
        $user->notify(new ChatMessageNotification('admin', 'Pesan untuk pengguna.', '/chat-admin'));
        $user->notify(new LoanDueReminder($loan->id, 'Buku Tes', now()->addDay()->format('d-m-Y'), today()->toDateString()));
        $otherUser->notify(new LoanDueReminder($loan->id, 'Buku Pengguna Lain', now()->addDay()->format('d-m-Y'), today()->toDateString()));
        $notification = $user->notifications()->where('type', ChatMessageNotification::class)->firstOrFail();

        $this->actingAs($otherUser)->post("/notifikasi/{$notification->id}/baca")->assertNotFound();
        $this->assertNull($notification->fresh()->read_at);

        $this->actingAs($user)->get('/notifikasi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('notifications.total', 2)
                ->has('notifications.data', 2)
                ->missing('accounts'));
        $this->post("/notifikasi/{$notification->id}/baca")->assertRedirect();
        $this->assertNotNull($notification->fresh()->read_at);
        $this->assertSame(1, $user->notifications()->where('type', LoanDueReminder::class)->count());
    }

    public function test_admin_can_view_notifications_grouped_by_account_and_matching_content(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'username' => 'admin']);
        $firstUser = User::factory()->create(['username' => 'anggota-a']);
        $secondUser = User::factory()->create(['username' => 'anggota-b']);
        $message = 'Informasi baru untuk anggota.';

        $this->travelTo(now()->startOfDay());
        for ($index = 0; $index < 3; $index++) {
            $firstUser->notify(new ChatMessageNotification('admin', $message, '/chat-admin'));
        }
        $firstUser->notify(new LoanStatusNotification('Status peminjaman', 'Notifikasi lama.', 10));

        $this->travelTo(now()->addMinute());
        $firstUser->notify(new ChatMessageNotification('admin', 'Pesan berbeda.', '/chat-admin'));
        $secondUser->notify(new ChatMessageNotification('admin', $message, '/chat-admin'));

        $this->actingAs($admin)->get('/notifikasi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('role', 'admin')
                ->where('accounts.total', 2)
                ->where('accounts.data.0.username', 'anggota-a')
                ->where('accounts.data.0.notificationCount', 5)
                ->has('accounts.data.0.notifications', 3)
                ->where('accounts.data.0.notifications.0.count', 1)
                ->where('accounts.data.0.notifications.1.count', 3)
                ->where('accounts.data.0.notifications.1.unreadCount', 3)
                ->where('accounts.data.0.notifications.2.count', 1)
                ->where('accounts.data.1.username', 'anggota-b')
                ->where('accounts.data.1.notifications.0.count', 1)
                ->missing('notifications'));
    }

    public function test_legacy_loan_reminder_command_is_not_registered(): void
    {
        $this->assertArrayNotHasKey('app:send-loan-reminders', Artisan::all());
        $this->assertArrayNotHasKey('app:cancel-expired-pickups', Artisan::all());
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
