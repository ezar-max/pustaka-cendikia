<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\ReadingProgress;
use App\Models\User;
use App\Services\PdfConverter;
use Database\Seeders\LibrarySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery\MockInterface;
use Tests\TestCase;

class EbookReadingTest extends TestCase
{
    use RefreshDatabase;

    public function test_opening_an_ebook_creates_only_one_read_log_per_user_per_day(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        $this->mock(PdfConverter::class, function (MockInterface $mock): void {
            $mock->shouldReceive('toImages')
                ->once()
                ->andReturnUsing(function (string $pdfPath, int $bookId): int {
                    Storage::disk('local')->put("books/{$bookId}/pages/page-1.jpg", 'page one');
                    Storage::disk('local')->put("books/{$bookId}/pages/page-2.jpg", 'page two');

                    return 2;
                });
        });
        $user = User::factory()->create();
        $book = $this->createEbook();

        $this->actingAs($user)
            ->get("/baca/{$book->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Reader')
                ->where('book.pageCount', 2)
                ->has('book.pageUrls', 2)
                ->where('book.pageUrls.0', "/baca/{$book->id}/halaman/page-1.jpg"));
        $this->get("/baca/{$book->id}")->assertOk();

        $this->assertDatabaseCount('reading_logs', 1);
        $this->assertDatabaseHas('reading_logs', [
            'user_id' => $user->id,
            'book_id' => $book->id,
            'source' => 'ebook',
            'read_date' => today()->toDateString(),
        ]);
        $this->assertDatabaseHas('reading_progress', [
            'user_id' => $user->id,
            'book_id' => $book->id,
            'last_page' => 1,
            'completed_at' => null,
        ]);
        $this->assertSame(1, ReadingProgress::query()
            ->where('user_id', $user->id)
            ->where('book_id', $book->id)
            ->count());
    }

    public function test_pdf_file_is_only_served_to_an_authenticated_user(): void
    {
        Storage::fake('local');
        $book = $this->createEbook();

        $this->get("/baca/{$book->id}/file")->assertRedirect('/login');

        $response = $this->actingAs(User::factory()->create())
            ->get("/baca/{$book->id}/file")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $this->assertStringContainsString('%PDF', $response->streamedContent());
    }

    public function test_ebook_page_image_is_only_served_to_an_authenticated_reader(): void
    {
        Storage::fake('local');
        $book = $this->createEbook();
        $pageUrl = "/baca/{$book->id}/halaman/page-1.jpg";
        Storage::disk('local')->put("books/{$book->id}/pages/page-1.jpg", 'page one');

        $this->get($pageUrl)->assertRedirect('/login');

        $response = $this->actingAs(User::factory()->create())
            ->get($pageUrl)
            ->assertOk()
            ->assertHeader('content-type', 'image/jpeg')
            ->assertHeader('x-content-type-options', 'nosniff');

        $this->assertSame('page one', $response->streamedContent());
    }

    public function test_seeded_digital_literacy_books_link_to_covers_and_readable_pdfs(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        Storage::disk('local')->put('ebooks/survey-pengguna-tik.pdf', '%PDF-1.4 contoh isi');
        Storage::disk('public')->put(
            'book-covers/survey-pengguna-tik.jpg',
            UploadedFile::fake()->image('cover.jpg', 320, 480)->getContent(),
        );

        $this->seed(LibrarySeeder::class);

        $book = Book::query()->where('title', 'Survey Pengguna TIK')->firstOrFail();
        $this->mock(PdfConverter::class, function (MockInterface $mock): void {
            $mock->shouldReceive('toImages')
                ->once()
                ->andReturnUsing(function (string $pdfPath, int $bookId): int {
                    Storage::disk('local')->put("books/{$bookId}/pages/page-1.jpg", 'page one');

                    return 1;
                });
        });
        $digitalBooks = Book::query()
            ->where('category_id', $book->category_id)
            ->where('type', 'ebook')
            ->whereNotNull('file_path')
            ->get();

        $this->assertCount(22, $digitalBooks);
        $this->assertTrue($digitalBooks->every(fn (Book $digitalBook): bool => $digitalBook->cover_path !== null));
        Storage::disk('local')->assertExists($book->file_path);
        Storage::disk('public')->assertExists($book->cover_path);

        $this->actingAs(User::factory()->create())
            ->get("/baca/{$book->id}")
            ->assertOk();

        $response = $this->get("/baca/{$book->id}/file")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $this->assertStringContainsString('%PDF', $response->streamedContent());
    }

    public function test_reading_progress_is_saved_for_the_current_user_and_page_bounds_are_checked(): void
    {
        Storage::fake('local');
        $book = $this->createEbook();
        $reader = User::factory()->create();
        $otherReader = User::factory()->create();

        $this->actingAs($reader)
            ->post("/baca/{$book->id}/progres", ['last_page' => 12])
            ->assertRedirect();

        $this->assertDatabaseHas('reading_progress', [
            'user_id' => $reader->id,
            'book_id' => $book->id,
            'last_page' => 12,
        ]);
        $this->assertDatabaseMissing('reading_progress', [
            'user_id' => $otherReader->id,
            'book_id' => $book->id,
        ]);

        $this->post("/baca/{$book->id}/progres", ['last_page' => 51])
            ->assertSessionHasErrors('last_page');
    }

    public function test_reaching_the_last_page_does_not_complete_until_the_reader_confirms(): void
    {
        Storage::fake('local');
        $book = $this->createEbook();
        $reader = User::factory()->create();

        $this->actingAs($reader)
            ->post("/baca/{$book->id}/progres", ['last_page' => 50])
            ->assertRedirect();
        $this->assertDatabaseHas('reading_progress', [
            'user_id' => $reader->id,
            'book_id' => $book->id,
            'last_page' => 50,
            'completed_at' => null,
        ]);

        $this->post("/baca/{$book->id}/progres", [
            'last_page' => 50,
            'completed' => true,
        ])->assertRedirect();
        $completedAt = $reader->readingProgress()->where('book_id', $book->id)->value('completed_at');
        $this->assertNotNull($completedAt);

        $this->post("/baca/{$book->id}/progres", ['last_page' => 49])->assertRedirect();
        $this->assertDatabaseHas('reading_progress', [
            'user_id' => $reader->id,
            'book_id' => $book->id,
            'last_page' => 49,
            'completed_at' => $completedAt,
        ]);
    }

    public function test_marking_a_book_complete_sets_page_progress_to_the_last_page(): void
    {
        Storage::fake('local');
        $book = $this->createEbook();
        $reader = User::factory()->create();

        $this->actingAs($reader)
            ->post("/baca/{$book->id}/progres", [
                'last_page' => 10,
                'completed' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('reading_progress', [
            'user_id' => $reader->id,
            'book_id' => $book->id,
            'last_page' => 50,
        ]);
        $progress = ReadingProgress::query()
            ->where('user_id', $reader->id)
            ->where('book_id', $book->id)
            ->firstOrFail();
        $this->assertNotNull($progress->completed_at);
    }

    public function test_legacy_physical_books_cannot_be_opened_or_saved_as_reading_progress(): void
    {
        $reader = User::factory()->create();
        $book = Book::factory()->create(['type' => 'fisik']);

        $this->actingAs($reader)
            ->get("/baca/{$book->id}")
            ->assertNotFound();
        $this->get("/baca/{$book->id}/halaman/page-1.jpg")->assertNotFound();
        $this->post("/baca/{$book->id}/progres", ['last_page' => 1])->assertForbidden();

        $this->assertDatabaseMissing('reading_progress', [
            'user_id' => $reader->id,
            'book_id' => $book->id,
        ]);
    }

    private function createEbook(): Book
    {
        Storage::disk('local')->put('ebooks/sample.pdf', '%PDF-1.4 contoh isi');

        return Book::factory()->create([
            'type' => 'ebook',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
            'file_path' => 'ebooks/sample.pdf',
            'page_count' => 50,
        ]);
    }
}
