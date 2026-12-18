<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\ReadingLog;
use App\Models\ReadingProgress;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfileControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_requires_authentication(): void
    {
        $this->get(route('profile.edit'))
            ->assertRedirect(route('login'));
    }

    public function test_profile_shows_empty_reading_stats_before_the_first_book(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('profile.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.totalBooks', 0)
                ->where('stats.currentlyReading', 0)
                ->where('stats.completedBooks', 0)
                ->has('recentActivity', 0)
                ->where('monthlyReading.0.total', 0)
                ->where('monthlyReading.5.total', 0));
    }

    public function test_profile_shows_only_the_users_ebook_progress_and_reading_activity(): void
    {
        $this->travelTo('2026-12-04 12:00:00');
        $user = User::factory()->create([
            'username' => 'Rani Contoh',
            'nis' => '12345678',
            'email' => 'rani@example.test',
        ]);
        $otherUser = User::factory()->create();

        $currentlyReading = $this->createProgress($user, 'Buku Sedang Dibaca', now()->subDays(2), now()->subDays(1));
        $this->createProgress($user, 'Buku Menunggu', now(), now());
        $this->createProgress($user, 'Buku Selesai', now()->subMonth(), now()->subMonth()->addDays(5), now()->subMonth()->addDays(5));
        $this->createProgress($user, 'Buku Lama', now()->subMonths(7), now()->subMonths(7)->addDays(2), now()->subMonths(7)->addDays(2));
        $this->createProgress($otherUser, 'Buku Pengguna Lain', now(), now());
        $this->createProgress($user, 'Buku Fisik Lama', now(), now(), null, 'fisik');
        ReadingLog::query()->create([
            'user_id' => $user->id,
            'book_id' => $currentlyReading->book_id,
            'source' => 'ebook',
            'read_date' => now()->subMonth()->startOfMonth()->addDays(10)->toDateString(),
        ]);
        ReadingLog::query()->create([
            'user_id' => $user->id,
            'book_id' => $currentlyReading->book_id,
            'source' => 'ebook',
            'read_date' => today()->subDay()->toDateString(),
        ]);
        ReadingLog::query()->create([
            'user_id' => $user->id,
            'book_id' => $currentlyReading->book_id,
            'source' => 'ebook',
            'read_date' => today()->toDateString(),
        ]);

        $this->actingAs($user)
            ->get(route('profile.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Profile/Edit')
                ->where('user.username', 'Rani Contoh')
                ->where('user.nis', '12345678')
                ->where('user.email', 'rani@example.test')
                ->where('stats.totalBooks', 4)
                ->where('stats.currentlyReading', 2)
                ->where('stats.completedBooks', 2)
                ->has('recentActivity', 4)
                ->where('recentActivity.0.action', 'Sedang membaca')
                ->where('recentActivity.0.bookTitle', 'Buku Menunggu')
                ->where('monthlyReading.0.total', 0)
                ->where('monthlyReading.4.total', 1)
                ->where('monthlyReading.5.total', 2));
    }

    private function createProgress(
        User $user,
        string $title,
        Carbon $startedAt,
        Carbon $lastReadAt,
        ?Carbon $completedAt = null,
        string $type = 'ebook',
    ): ReadingProgress {
        $book = Book::factory()->create([
            'title' => $title,
            'type' => $type,
            'file_path' => $type === 'ebook' ? 'ebooks/'.str()->slug($title).'.pdf' : null,
        ]);

        return ReadingProgress::query()->create([
            'user_id' => $user->id,
            'book_id' => $book->id,
            'last_page' => 1,
            'started_at' => $startedAt,
            'last_read_at' => $lastReadAt,
            'completed_at' => $completedAt,
        ]);
    }
}
