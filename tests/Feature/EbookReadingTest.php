<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EbookReadingTest extends TestCase
{
    use RefreshDatabase;

    public function test_opening_an_ebook_creates_only_one_read_log_per_user_per_day(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $book = $this->createEbook();

        $this->actingAs($user)
            ->get("/baca/{$book->id}")
            ->assertOk();
        $this->get("/baca/{$book->id}")->assertOk();

        $this->assertDatabaseCount('reading_logs', 1);
        $this->assertDatabaseHas('reading_logs', [
            'user_id' => $user->id,
            'book_id' => $book->id,
            'source' => 'ebook',
            'read_date' => today()->toDateString(),
        ]);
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
