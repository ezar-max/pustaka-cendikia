<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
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
                'class_name' => 'X IPA 1',
                'email' => 'anggota@example.test',
                'role' => 'pengguna',
                'password' => 'AnggotaPassword123!',
                'password_confirmation' => 'AnggotaPassword123!',
            ])
            ->assertRedirect(route('admin.pengguna.index'));

        $user = User::query()->where('email', 'anggota@example.test')->firstOrFail();
        $this->assertSame('pengguna', $user->role);
        $this->assertSame('X IPA 1', $user->class_name);
        $this->assertTrue($user->must_change_password);
        $this->assertTrue(Hash::check('AnggotaPassword123!', $user->password));
    }

    public function test_admin_can_create_a_guru_account(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post('/admin/pengguna', [
                'username' => 'guru-baru',
                'nis' => '',
                'class_name' => '',
                'email' => 'guru@example.test',
                'role' => 'guru',
                'password' => 'GuruPassword123!',
                'password_confirmation' => 'GuruPassword123!',
            ])
            ->assertRedirect(route('admin.pengguna.index'));

        $guru = User::query()->where('email', 'guru@example.test')->firstOrFail();
        $this->assertSame('guru', $guru->role);
        $this->assertNull($guru->nis);
        $this->assertNull($guru->class_name);
        $this->assertTrue($guru->must_change_password);
        $this->assertTrue(Hash::check('GuruPassword123!', $guru->password));
    }

    public function test_guru_can_create_pengguna_accounts_but_cannot_assign_staff_roles(): void
    {
        $guru = User::factory()->create(['role' => 'guru']);

        $this->actingAs($guru)
            ->post('/admin/pengguna', [
                'username' => 'murid-baru',
                'nis' => '12345678',
                'class_name' => 'X IPA 1',
                'email' => 'murid@example.test',
                'role' => 'pengguna',
                'password' => 'MuridPassword123!',
                'password_confirmation' => 'MuridPassword123!',
            ])
            ->assertRedirect(route('admin.pengguna.index'));

        $murid = User::query()->where('email', 'murid@example.test')->firstOrFail();
        $this->assertSame('pengguna', $murid->role);
        $this->assertSame('X IPA 1', $murid->class_name);
        $this->assertTrue($murid->must_change_password);

        $this->post('/admin/pengguna', [
            'username' => 'guru-lain',
            'nis' => '',
            'class_name' => '',
            'email' => 'guru-lain@example.test',
            'role' => 'guru',
            'password' => 'GuruPassword123!',
            'password_confirmation' => 'GuruPassword123!',
        ])->assertSessionHasErrors('role');
    }

    public function test_guru_can_only_view_pengguna_accounts_and_cannot_access_admin_features(): void
    {
        $guru = User::factory()->create(['role' => 'guru']);
        $admin = User::factory()->create(['role' => 'admin']);
        $pengguna = User::factory()->create(['role' => 'pengguna']);

        $this->actingAs($guru)
            ->get('/admin/pengguna')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Users/Index')
                ->where('canAssignElevatedRoles', false)
                ->has('users.data', 1)
                ->where('users.data.0.role', 'pengguna'));

        $this->get("/admin/pengguna/{$admin->id}")->assertForbidden();
        $this->get("/admin/pengguna/{$admin->id}/ubah")->assertForbidden();
        $this->put("/admin/pengguna/{$pengguna->id}", [
            'username' => $pengguna->username,
            'nis' => $pengguna->nis,
            'class_name' => $pengguna->class_name,
            'email' => $pengguna->email,
            'role' => 'admin',
        ])->assertSessionHasErrors('role');
        $this->assertSame('pengguna', $pengguna->fresh()->role);
        $this->post("/admin/pengguna/{$admin->id}/status")->assertForbidden();
        $this->get('/admin/dashboard')->assertForbidden();
        $this->get('/admin/buku')->assertForbidden();
    }

    public function test_admin_can_update_user_details_reset_password_and_toggle_active_status(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['username' => 'anggota-lama']);

        $this->actingAs($admin)
            ->put("/admin/pengguna/{$user->id}", [
                'username' => 'anggota-baru',
                'nis' => $user->nis,
                'class_name' => 'XI IPA 2',
                'email' => $user->email,
                'role' => 'pengguna',
                'password' => 'PasswordBaru123!',
                'password_confirmation' => 'PasswordBaru123!',
            ])
            ->assertRedirect(route('admin.pengguna.index'));

        $this->assertSame('anggota-baru', $user->fresh()->username);
        $this->assertTrue(Hash::check('PasswordBaru123!', $user->fresh()->password));
        $this->assertTrue($user->fresh()->must_change_password);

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
