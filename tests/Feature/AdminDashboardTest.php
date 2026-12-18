<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\ReadingLog;
use App\Models\ReadingProgress;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dashboard_shows_reading_analytics_and_recent_member_messages(): void
    {
        $this->travelTo('2026-12-05 12:00:00');

        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create([
            'username' => 'siti_rahma',
            'nis' => '20231045',
        ]);
        $book = Book::factory()->create([
            'title' => 'Bumi Manusia',
            'type' => 'ebook',
            'file_path' => 'ebooks/bumi-manusia.pdf',
            'page_count' => 120,
        ]);
        ReadingProgress::query()->create([
            'user_id' => $member->id,
            'book_id' => $book->id,
            'last_page' => 120,
            'started_at' => now()->subDays(2),
            'last_read_at' => now()->subDay(),
            'completed_at' => now()->subHour(),
        ]);
        ReadingLog::query()->create([
            'user_id' => $member->id,
            'book_id' => $book->id,
            'source' => 'ebook',
            'read_date' => today()->toDateString(),
        ]);

        $this->actingAs($admin)
            ->get('/admin/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('stats.digitalBooks', 1)
                ->where('stats.currentlyReading', 0)
                ->where('stats.completedBooks', 1)
                ->where('stats.activeReaders', 1)
                ->where('weeklyTrend.4.started', 1)
                ->where('weeklyTrend.6.completed', 1)
                ->where('weeklyTrend', function ($trend): bool {
                    $this->assertSame(1, $trend->sum('activeReaders'));

                    return true;
                })
                ->where('monthlyTrend.5.started', 1)
                ->where('monthlyTrend.5.completed', 1)
                ->where('monthlyTrend.5.activeReaders', 1)
                ->where('recentReading.0.username', 'siti_rahma')
                ->where('recentReading.0.title', 'Bumi Manusia')
                ->where('recentReading.0.completed', true)
            );
    }
}
