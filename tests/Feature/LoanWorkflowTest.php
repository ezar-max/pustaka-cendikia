<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\LoanStatusNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LoanWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_borrowing_pages_and_actions_are_unavailable(): void
    {
        $this->get('/peminjaman')->assertNotFound();
        $this->get('/peminjaman/riwayat')->assertNotFound();
        $this->post('/peminjaman')->assertNotFound();
        $this->post('/peminjaman/1/batal')->assertNotFound();
        $this->post('/peminjaman/1/perpanjang')->assertNotFound();
        $this->get('/admin/peminjaman')->assertNotFound();
        $this->post('/admin/peminjaman/1/setujui')->assertNotFound();
        $this->post('/admin/peminjaman/1/tolak')->assertNotFound();
        $this->post('/admin/peminjaman/1/diambil')->assertNotFound();
        $this->post('/admin/peminjaman/1/kembalikan')->assertNotFound();
        $this->post('/admin/peminjaman/1/denda-lunas')->assertNotFound();
    }

    public function test_existing_borrowing_notifications_link_back_to_the_catalog(): void
    {
        $user = User::factory()->create();
        $user->notify(new LoanStatusNotification('Peminjaman selesai', 'Riwayat peminjaman lama.', 1));

        $this->actingAs($user)
            ->get('/notifikasi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('notifications.data.0.url', '/koleksi'));
    }
}
