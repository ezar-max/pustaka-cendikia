<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminUserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_a_user_with_a_hashed_password(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post('/admin/pengguna', [
                'username' => 'anggota-baru',
                'nis' => '123456',
                'email' => 'anggota@example.test',
                'role' => 'pengguna',
                'password' => 'AnggotaPassword123!',
                'password_confirmation' => 'AnggotaPassword123!',
            ])
            ->assertRedirect(route('admin.pengguna.index'));

        $user = User::query()->where('email', 'anggota@example.test')->firstOrFail();
        $this->assertSame('pengguna', $user->role);
        $this->assertTrue(Hash::check('AnggotaPassword123!', $user->password));
    }

    public function test_admin_can_update_user_details_reset_password_and_toggle_active_status(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['username' => 'anggota-lama']);

        $this->actingAs($admin)
            ->put("/admin/pengguna/{$user->id}", [
                'username' => 'anggota-baru',
                'nis' => $user->nis,
                'email' => $user->email,
                'role' => 'pengguna',
                'password' => 'PasswordBaru123!',
                'password_confirmation' => 'PasswordBaru123!',
            ])
            ->assertRedirect(route('admin.pengguna.index'));

        $this->assertSame('anggota-baru', $user->fresh()->username);
        $this->assertTrue(Hash::check('PasswordBaru123!', $user->fresh()->password));

        $this->post("/admin/pengguna/{$user->id}/status")->assertRedirect();
        $this->assertFalse($user->fresh()->is_active);
    }

    public function test_admin_cannot_deactivate_the_admin_account_in_use(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post("/admin/pengguna/{$admin->id}/status")
            ->assertUnprocessable();

        $this->assertTrue($admin->fresh()->is_active);
    }

    public function test_users_cannot_access_admin_user_management(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/admin/pengguna')
            ->assertForbidden();
    }
}
