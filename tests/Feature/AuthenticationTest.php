<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeded_admin_can_sign_in_to_admin_dashboard(): void
    {
        $this->seed();

        $admin = User::where('email', 'admin@gmail.com')->firstOrFail();
        $this->assertTrue(Hash::check('admin123', $admin->password));

        $this->post('/login', [
            'nis' => 'admin@gmail.com',
            'email' => 'admin@gmail.com',
            'password' => 'admin123',
        ])->assertRedirect(route('admin.dashboard'));

        $this->assertAuthenticatedAs($admin);
    }

    public function test_public_registration_page_is_unavailable(): void
    {
        $this->get('/register')->assertNotFound();
        $this->post('/register')->assertNotFound();
    }

    public function test_user_with_initial_password_is_redirected_to_change_password(): void
    {
        User::factory()->create([
            'nis' => '12345678',
            'email' => 'pembaca@example.test',
            'password' => 'password-awal',
            'must_change_password' => true,
        ]);

        $this->post('/login', [
            'nis' => '12345678',
            'password' => 'password-awal',
        ])->assertRedirect(route('password.change.edit'));
    }

    public function test_guru_sign_in_redirects_to_user_management(): void
    {
        User::factory()->create([
            'role' => 'guru',
            'email' => 'guru@example.test',
            'password' => 'kata-sandi-guru',
        ]);

        $this->post('/login', [
            'nis' => 'guru@example.test',
            'password' => 'kata-sandi-guru',
        ])->assertRedirect(route('admin.pengguna.index'));
    }

    public function test_guru_with_initial_password_must_change_it_before_user_management(): void
    {
        $guru = User::factory()->create([
            'role' => 'guru',
            'email' => 'guru@example.test',
            'password' => 'kata-sandi-awal',
            'must_change_password' => true,
        ]);

        $this->post('/login', [
            'nis' => 'guru@example.test',
            'password' => 'kata-sandi-awal',
        ])->assertRedirect(route('password.change.edit'));

        $this->put('/ganti-password-awal', [
            'current_password' => 'kata-sandi-awal',
            'password' => 'kata-sandi-baru',
            'password_confirmation' => 'kata-sandi-baru',
        ])->assertRedirect(route('admin.pengguna.index'));

        $this->assertFalse($guru->fresh()->must_change_password);
        $this->assertTrue(Hash::check('kata-sandi-baru', $guru->fresh()->password));
    }

    public function test_user_can_replace_initial_password_and_continue(): void
    {
        $user = User::factory()->create([
            'password' => 'password-awal',
            'must_change_password' => true,
        ]);

        $this->actingAs($user)
            ->put('/ganti-password-awal', [
                'current_password' => 'password-awal',
                'password' => 'kata-sandi-baru',
                'password_confirmation' => 'kata-sandi-baru',
            ])
            ->assertRedirect(route('dashboard'));

        $this->assertFalse($user->fresh()->must_change_password);
        $this->assertTrue(Hash::check('kata-sandi-baru', $user->fresh()->password));
    }

    public function test_users_cannot_open_admin_pages(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get('/admin/dashboard')
            ->assertForbidden();
    }

    public function test_inactive_accounts_cannot_sign_in(): void
    {
        User::factory()->create([
            'email' => 'nonaktif@example.test',
            'password' => 'rahasia123',
            'is_active' => false,
        ]);

        $this->post('/login', [
            'nis' => 'nonaktif@example.test',
            'email' => 'nonaktif@example.test',
            'password' => 'rahasia123',
        ])->assertSessionHasErrors('email');

        $this->assertGuest();
    }
}
