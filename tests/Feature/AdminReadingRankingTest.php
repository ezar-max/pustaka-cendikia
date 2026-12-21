<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\ReadingLog;
use App\Models\ReadingProgress;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminReadingRankingTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_sees_readers_ranked_by_books_read_then_books_completed(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $mostCompleted = User::factory()->create([
            'username' => 'reader_most_completed',
            'nis' => '10002',
            'class_name' => 'X RPL 2',
        ]);
        $mostRead = User::factory()->create(['username' => 'reader_most_read']);
        $fewerRead = User::factory()->create(['username' => 'reader_fewer_read']);
        $staffReader = User::factory()->create(['role' => 'guru', 'username' => 'staff_reader']);
        $physicalReader = User::factory()->create(['username' => 'reader_physical_only']);
        User::factory()->create(['username' => 'reader_without_progress']);

        $books = collect(range(1, 4))
            ->map(fn (int $number): Book => Book::factory()->create([
                'type' => 'ebook',
                'file_path' => "ebooks/ranking-{$number}.pdf",
                'page_count' => 20,
            ]));

        $this->createProgress($mostCompleted, $books[0], true, '2026-12-04 11:00:00');
        $this->createProgress($mostCompleted, $books[1], true, '2026-12-04 12:00:00');
        $this->createProgress($mostCompleted, $books[2], false, '2026-12-03 10:00:00');

        $this->createProgress($mostRead, $books[0], true, '2026-12-02 10:00:00');
        $this->createProgress($mostRead, $books[1], false, '2026-12-02 11:00:00');
        $this->createProgress($mostRead, $books[2], false, '2026-12-02 12:00:00');

        $this->createProgress($fewerRead, $books[0], true, '2026-12-01 10:00:00');
        $this->createProgress($fewerRead, $books[1], true, '2026-12-01 11:00:00');

        $this->createReadingLog($mostCompleted, $books[0], 'ebook', '2026-12-03');
        $this->createReadingLog($mostCompleted, $books[0], 'ebook', '2026-12-04');
        $this->createReadingLog($mostCompleted, $books[1], 'ebook', '2026-12-04');
        $this->createReadingLog($mostCompleted, $books[2], 'ebook', '2026-12-03');

        foreach (array_slice($books->all(), 0, 3) as $book) {
            $this->createReadingLog($mostRead, $book, 'ebook', '2026-12-02');
        }

        foreach (array_slice($books->all(), 0, 2) as $book) {
            $this->createReadingLog($fewerRead, $book, 'ebook', '2026-12-01');
        }

        foreach ($books as $book) {
            $this->createProgress($staffReader, $book, true, '2026-12-05 10:00:00');
            $this->createReadingLog($staffReader, $book, 'ebook', '2026-12-05');
        }

        $physicalBook = Book::factory()->create(['type' => 'fisik']);
        $this->createReadingLog($physicalReader, $physicalBook, 'fisik', '2026-12-05');

        $this->actingAs($admin)
            ->get('/admin/peringkat')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Ranking/Index')
                ->where('readers.total', 4)
                ->where('readers.data.0.rank', 1)
                ->where('readers.data.0.username', 'reader_most_completed')
                ->where('readers.data.0.nis', '10002')
                ->where('readers.data.0.className', 'X RPL 2')
                ->where('readers.data.0.booksReadCount', 3)
                ->where('readers.data.0.booksCompletedCount', 2)
                ->where('readers.data.0.currentlyReadingCount', 1)
                ->where('readers.data.0.lastReadAt', '2026-12-04T00:00:00+07:00')
                ->where('readers.data.1.username', 'reader_most_read')
                ->where('readers.data.1.booksReadCount', 3)
                ->where('readers.data.1.booksCompletedCount', 1)
                ->where('readers.data.2.username', 'reader_fewer_read')
                ->where('readers.data.2.booksReadCount', 2)
                ->where('readers.data.3.username', 'reader_physical_only')
                ->where('readers.data.3.booksReadCount', 1)
            );
    }

    public function test_non_admin_cannot_access_the_reading_ranking(): void
    {
        $user = User::factory()->create(['role' => 'pengguna']);

        $this->actingAs($user)
            ->get('/admin/peringkat')
            ->assertForbidden();
    }

    public function test_ranking_positions_continue_across_pages(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $book = Book::factory()->create(['type' => 'ebook', 'file_path' => 'ebooks/ranking-page.pdf']);

        for ($number = 1; $number <= 21; $number++) {
            $user = User::factory()->create([
                'username' => sprintf('reader_%02d', $number),
            ]);
            $this->createReadingLog($user, $book, 'ebook', '2026-12-01');
        }

        $this->actingAs($admin)
            ->get('/admin/peringkat?page=2')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('readers.current_page', 2)
                ->where('readers.data.0.rank', 21)
                ->where('readers.data.0.username', 'reader_21')
            );
    }

    public function test_admin_can_open_a_reader_book_history_from_the_ranking(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $reader = User::factory()->create([
            'username' => 'reader_history',
            'nis' => '20261234',
            'class_name' => 'XI RPL 1',
        ]);
        $ebook = Book::factory()->create([
            'title' => 'Digital History Book',
            'type' => 'ebook',
            'file_path' => 'ebooks/digital-history.pdf',
            'page_count' => 20,
        ]);
        $physicalBook = Book::factory()->create([
            'title' => 'Physical History Book',
            'type' => 'fisik',
        ]);

        $this->createProgress($reader, $ebook, true, '2026-12-04 12:00:00');
        $this->createReadingLog($reader, $ebook, 'ebook', '2026-12-03');
        $this->createReadingLog($reader, $ebook, 'ebook', '2026-12-04');
        $this->createReadingLog($reader, $physicalBook, 'fisik', '2026-12-05');

        $this->actingAs($admin)
            ->get("/admin/peringkat/{$reader->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Ranking/Reader')
                ->where('reader.username', 'reader_history')
                ->where('reader.nis', '20261234')
                ->where('reader.className', 'XI RPL 1')
                ->where('books.total', 2)
                ->where('books.data.0.title', 'Physical History Book')
                ->where('books.data.0.type', 'fisik')
                ->where('books.data.0.status', 'Log bacaan tercatat')
                ->where('books.data.0.progressPercent', null)
                ->where('books.data.1.title', 'Digital History Book')
                ->where('books.data.1.status', 'Selesai dibaca')
                ->where('books.data.1.progressPercent', 100)
            );
    }

    public function test_non_reader_accounts_do_not_have_a_ranking_history_page(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $teacher = User::factory()->create(['role' => 'guru']);

        $this->actingAs($admin)
            ->get("/admin/peringkat/{$teacher->id}")
            ->assertNotFound();
    }

    public function test_non_admin_cannot_open_a_reader_book_history(): void
    {
        $user = User::factory()->create(['role' => 'pengguna']);
        $reader = User::factory()->create(['role' => 'pengguna']);

        $this->actingAs($user)
            ->get("/admin/peringkat/{$reader->id}")
            ->assertForbidden();
    }

    public function test_guest_is_redirected_to_login_from_the_reading_ranking(): void
    {
        $this->get('/admin/peringkat')
            ->assertRedirect('/login');
    }

    private function createProgress(User $user, Book $book, bool $completed, string $lastReadAt): void
    {
        ReadingProgress::query()->create([
            'user_id' => $user->id,
            'book_id' => $book->id,
            'last_page' => $completed ? 20 : 5,
            'started_at' => '2026-11-30 09:00:00',
            'last_read_at' => $lastReadAt,
            'completed_at' => $completed ? $lastReadAt : null,
        ]);
    }

    private function createReadingLog(User $user, Book $book, string $source, string $readDate): void
    {
        ReadingLog::query()->create([
            'user_id' => $user->id,
            'book_id' => $book->id,
            'source' => $source,
            'read_date' => $readDate,
        ]);
    }
}
