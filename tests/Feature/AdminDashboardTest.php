<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Conversation;
use App\Models\Loan;
use App\Models\Message;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dashboard_shows_current_month_loans_and_recent_member_messages(): void
    {
        $this->travelTo('2026-12-05 12:00:00');

        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create([
            'username' => 'siti_rahma',
            'nis' => '20231045',
        ]);
        $book = Book::factory()->create(['title' => 'Bumi Manusia']);

        Loan::query()->create([
            'code' => 'PC-DASH-001',
            'user_id' => $member->id,
            'book_id' => $book->id,
            'status' => Loan::STATUS_BORROWED,
            'requested_at' => now()->subDays(2),
            'borrowed_at' => now()->subDay(),
            'due_at' => now()->addDays(6),
        ]);
        Loan::query()->create([
            'code' => 'PC-DASH-002',
            'user_id' => $member->id,
            'book_id' => $book->id,
            'status' => Loan::STATUS_RETURNED,
            'requested_at' => '2026-11-30 10:00:00',
        ]);

        $conversation = Conversation::query()->create(['user_id' => $member->id]);
        Message::query()->create([
            'conversation_id' => $conversation->id,
            'sender_id' => $member->id,
            'body' => 'Apakah buku Bumi Manusia tersedia?',
            'created_at' => now()->subMinutes(10),
        ]);
        Message::query()->create([
            'conversation_id' => $conversation->id,
            'sender_id' => $admin->id,
            'body' => 'Silakan cek katalog.',
            'created_at' => now()->subMinutes(5),
        ]);

        $this->actingAs($admin)
            ->get('/admin/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('stats.totalBooks', 1)
                ->where('stats.monthlyLoans', 1)
                ->has('recentLoans', 2)
                ->where('recentLoans.0.member', 'siti_rahma')
                ->where('recentLoans.0.title', 'Bumi Manusia')
                ->has('recentMessages', 1)
                ->where('recentMessages.0.body', 'Apakah buku Bumi Manusia tersedia?')
            );
    }
}
