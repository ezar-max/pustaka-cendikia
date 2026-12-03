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
            'email' => 'admin@gmail.com',
            'password' => 'admin123',
        ])->assertRedirect(route('admin.dashboard'));

        $this->assertAuthenticatedAs($admin);
    }

    public function test_registration_always_creates_a_pengguna_account(): void
    {
        $this->post('/register', [
            'username' => 'pembaca_baru',
            'nis' => '12345678',
            'email' => 'pembaca@example.test',
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
        ])->assertRedirect(route('dashboard'));

        $user = User::where('email', 'pembaca@example.test')->firstOrFail();

        $this->assertSame('pengguna', $user->role);
        $this->assertTrue(Hash::check('rahasia123', $user->password));
        $this->assertAuthenticatedAs($user);
    }

    public function test_registration_rejects_duplicate_username_nis_and_email(): void
    {
        User::factory()->create([
            'username' => 'sudahada',
            'nis' => '87654321',
            'email' => 'sudahada@example.test',
        ]);

        $this->post('/register', [
            'username' => 'sudahada',
            'nis' => '87654321',
            'email' => 'sudahada@example.test',
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
        ])->assertSessionHasErrors(['username', 'nis', 'email']);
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
            'email' => 'nonaktif@example.test',
            'password' => 'rahasia123',
        ])->assertSessionHasErrors('email');

        $this->assertGuest();
    }
}
