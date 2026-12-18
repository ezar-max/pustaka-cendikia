<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Category;
use App\Models\ReadingLog;
use App\Models\ReadingProgress;
use App\Models\User;
use App\Services\PdfConverter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery\MockInterface;
use Tests\TestCase;

class BookCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_catalog_search_returns_matching_ebooks_and_physical_books(): void
    {
        $user = User::factory()->create();
        $matchingBook = Book::factory()->create([
            'title' => 'Sejarah Nusantara',
            'type' => 'ebook',
            'file_path' => 'ebooks/sejarah.pdf',
        ]);
        Book::factory()->create([
            'title' => 'Sejarah Fisik',
            'type' => 'fisik',
        ]);
        Book::factory()->create([
            'title' => 'Kumpulan Cerita',
            'type' => 'ebook',
            'file_path' => 'ebooks/kumpulan.pdf',
            'is_active' => false,
        ]);

        $this->actingAs($user)
            ->get('/koleksi?q=Sejarah')
            ->assertOk()
            ->assertSee('Sejarah Nusantara')
            ->assertSee('Sejarah Fisik')
            ->assertDontSee('Kumpulan Cerita');

        $this->assertSame('Sejarah Nusantara', $matchingBook->fresh()->title);
    }

    public function test_dashboard_and_full_book_catalog_are_separate_pages(): void
    {
        $user = User::factory()->create();
        Book::factory()->count(2)->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/available.pdf',
            'is_active' => true,
        ]);
        Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/inactive.pdf',
            'is_active' => false,
        ]);
        Book::factory()->create(['type' => 'fisik']);

        $this->actingAs($user)->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('totalBooks', 2)
                ->has('recommendedBooks', 2)
                ->has('weeklyTopBooks', 0)
                ->has('continueReading', 0)
                ->has('newBooks', 2));

        $this->get('/koleksi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Books/Index')
                ->where('books.total', 3)
                ->has('books.data', 3));
    }

    public function test_user_can_open_a_physical_book_detail_without_a_borrowing_action(): void
    {
        $user = User::factory()->create();
        $book = Book::factory()->create([
            'type' => 'fisik',
            'stock_total' => 3,
            'stock_available' => 2,
            'shelf_location' => 'A-10',
        ]);

        $this->actingAs($user)
            ->get("/buku/{$book->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Books/Show')
                ->where('book.type', 'fisik')
                ->where('book.stockAvailable', 2)
                ->where('book.shelfLocation', 'A-10'));
    }

    public function test_dashboard_uses_saved_progress_and_recent_reading_logs(): void
    {
        $user = User::factory()->create();
        $ebook = Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/sample.pdf',
            'page_count' => 80,
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $olderBook = Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/older.pdf',
            'page_count' => 80,
        ]);

        $progress = ReadingProgress::query()->create([
            'user_id' => $user->id,
            'book_id' => $ebook->id,
            'last_page' => 20,
            'started_at' => now(),
            'last_read_at' => now(),
        ]);
        ReadingLog::query()->create([
            'user_id' => $user->id,
            'book_id' => $ebook->id,
            'source' => 'ebook',
            'read_date' => today()->toDateString(),
        ]);
        ReadingLog::query()->create([
            'user_id' => $user->id,
            'book_id' => $olderBook->id,
            'source' => 'fisik',
            'read_date' => today()->subDays(8)->toDateString(),
        ]);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('username', $user->username)
                ->has('continueReading', 1)
                ->where('continueReading.0.progressPercent', 25)
                ->where('continueReading.0.lastReadAt', $progress->last_read_at->format(DATE_ATOM))
                ->has('recommendedBooks', 1)
                ->where('recommendedBooks.0.title', $olderBook->title)
                ->has('weeklyTopBooks', 1)
                ->where('weeklyTopBooks.0.readingCount', 1)
                ->where('readingStats.currentlyReading', 1)
                ->where('readingStats.completedBooks', 0)
            );
    }

    public function test_public_landing_features_only_active_ebooks_with_files(): void
    {
        Book::factory()->create([
            'title' => 'Ebook Siap Baca',
            'type' => 'ebook',
            'file_path' => 'ebooks/siap-baca.pdf',
            'cover_path' => 'book-covers/siap-baca.jpg',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        Book::factory()->create([
            'title' => 'Ebook Tanpa File',
            'type' => 'ebook',
            'file_path' => null,
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        Book::factory()->create(['title' => 'Buku Nonaktif', 'is_active' => false]);

        config([
            'app.url' => 'http://localhost:8000',
            'filesystems.disks.public.url' => 'http://localhost:8000/storage',
        ]);

        $this->get('http://127.0.0.1:8000/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->where('totalBooks', 1)
                ->where('ebookCount', 1)
                ->has('featuredBooks', 1)
                ->where('featuredBooks.0.title', 'Ebook Siap Baca')
                ->where('featuredBooks.0.coverUrl', '/storage/book-covers/siap-baca.jpg')
            );
    }

    public function test_public_landing_uses_responsive_webp_cover_variants_when_available(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        Storage::disk('public')->put(
            'book-covers/siap-baca.jpg',
            UploadedFile::fake()->image('siap-baca.jpg', 640, 906)->getContent(),
        );
        Storage::disk('public')->put('book-covers/siap-baca-320.webp', 'small webp');
        Storage::disk('public')->put('book-covers/siap-baca-640.webp', 'large webp');
        Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/siap-baca.pdf',
            'cover_path' => 'book-covers/siap-baca.jpg',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->where('featuredBooks.0.coverUrl', '/storage/book-covers/siap-baca-640.webp')
                ->where(
                    'featuredBooks.0.coverSrcSet',
                    '/storage/book-covers/siap-baca-320.webp 320w, /storage/book-covers/siap-baca-640.webp 640w',
                )
            );
    }

    public function test_admin_cover_upload_creates_responsive_webp_variants_and_keeps_original(): void
    {
        if (! extension_loaded('gd') || ! function_exists('imagewebp')) {
            $this->markTestSkipped('GD with WebP support is required to optimize book cover uploads.');
        }

        Storage::fake('local');
        Storage::fake('public');
        $this->mock(PdfConverter::class, function (MockInterface $mock): void {
            $mock->shouldReceive('toImages')->once()->andReturn(1);
        });
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->post('/admin/buku', [
                'category_id' => $category->id,
                'type' => 'ebook',
                'title' => 'Buku Dengan Sampul',
                'author' => 'Penulis',
                'cover' => UploadedFile::fake()->image('sampul.jpg', 640, 906),
                'file' => UploadedFile::fake()->createWithContent('buku.pdf', '%PDF-1.4 isi contoh'),
            ])
            ->assertRedirect(route('admin.buku.index'));

        $book = Book::where('title', 'Buku Dengan Sampul')->firstOrFail();

        Storage::disk('public')->assertExists($book->cover_path);
        Storage::disk('public')->assertExists(Book::coverVariantPath($book->cover_path, 320));
        Storage::disk('public')->assertExists(Book::coverVariantPath($book->cover_path, 640));
        $this->assertSame(
            '/storage/'.Book::coverVariantPath($book->cover_path, 640),
            $book->coverImage()['url'],
        );
        $this->assertNull($book->stock_available);
    }

    public function test_admin_can_create_a_physical_book_with_available_stock(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->post('/admin/buku', [
                'category_id' => $category->id,
                'type' => 'fisik',
                'title' => 'Buku Baru',
                'author' => 'Penulis',
                'stock_total' => 4,
                'shelf_location' => 'A-10',
            ])
            ->assertRedirect(route('admin.buku.index'));

        $this->assertDatabaseHas('books', [
            'title' => 'Buku Baru',
            'type' => 'fisik',
            'stock_total' => 4,
            'stock_available' => 4,
            'shelf_location' => 'A-10',
        ]);
    }

    public function test_admin_cannot_delete_a_category_still_used_by_books(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $book = Book::factory()->create();

        $this->actingAs($admin)
            ->from('/admin/kategori')
            ->delete("/admin/kategori/{$book->category_id}")
            ->assertRedirect('/admin/kategori')
            ->assertSessionHasErrors('category');

        $this->assertDatabaseHas('categories', ['id' => $book->category_id]);
    }

    public function test_regular_users_cannot_access_admin_book_management(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/admin/buku')
            ->assertForbidden();
    }

    public function test_ebook_upload_rejects_non_pdf_files(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->from('/admin/buku/tambah')
            ->post('/admin/buku', [
                'category_id' => $category->id,
                'type' => 'ebook',
                'title' => 'Ebook Tidak Valid',
                'author' => 'Penulis',
                'file' => UploadedFile::fake()->create('ebook.exe', 5, 'application/octet-stream'),
            ])
            ->assertRedirect('/admin/buku/tambah')
            ->assertSessionHasErrors('file');
    }

    public function test_admin_stores_ebook_pdfs_on_the_private_local_disk(): void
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
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->post('/admin/buku', [
                'category_id' => $category->id,
                'type' => 'ebook',
                'title' => 'Ebook Panduan',
                'author' => 'Penulis',
                'file' => UploadedFile::fake()->createWithContent('panduan.pdf', '%PDF-1.4 isi contoh'),
            ])
            ->assertRedirect(route('admin.buku.index'));

        $book = Book::where('title', 'Ebook Panduan')->firstOrFail();

        $this->assertNotNull($book->file_path);
        $this->assertSame($book->file_path, $book->pdf_path);
        $this->assertSame(2, $book->total_pages);
        Storage::disk('local')->assertExists($book->file_path);
        Storage::disk('local')->assertExists("books/{$book->id}/pages/page-1.jpg");
        $this->assertNull($book->stock_available);
    }

    public function test_pdf_conversion_failure_rolls_back_new_ebook_and_shows_a_form_error(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        $this->mock(PdfConverter::class, function (MockInterface $mock): void {
            $mock->shouldReceive('toImages')
                ->once()
                ->andThrow(new \RuntimeException('Konversi PDF gagal. Pastikan PDF valid dan Poppler (pdftoppm) terpasang.'));
        });
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->from('/admin/buku/tambah')
            ->post('/admin/buku', [
                'category_id' => $category->id,
                'type' => 'ebook',
                'title' => 'Ebook Gagal Konversi',
                'author' => 'Penulis',
                'file' => UploadedFile::fake()->createWithContent('ebook.pdf', '%PDF-1.4 isi contoh'),
            ])
            ->assertRedirect('/admin/buku/tambah')
            ->assertSessionHasErrors([
                'file' => 'Konversi PDF gagal. Pastikan PDF valid dan Poppler (pdftoppm) terpasang.',
            ]);

        $this->assertDatabaseMissing('books', ['title' => 'Ebook Gagal Konversi']);
        $this->assertSame([], Storage::disk('local')->allFiles('ebooks'));
        $this->assertSame([], Storage::disk('public')->allFiles('books'));
    }

    public function test_ebook_upload_shows_poppler_setup_error_when_converter_is_unavailable(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        config(['services.pdf.pdftoppm' => base_path('missing-pdftoppm-for-test.exe')]);
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->from('/admin/buku/tambah')
            ->post('/admin/buku', [
                'category_id' => $category->id,
                'type' => 'ebook',
                'title' => 'Ebook Tanpa Poppler',
                'author' => 'Penulis',
                'file' => UploadedFile::fake()->createWithContent('ebook.pdf', '%PDF-1.4 isi contoh'),
            ])
            ->assertRedirect('/admin/buku/tambah')
            ->assertSessionHasErrors([
                'file' => 'Poppler (pdftoppm) tidak ditemukan. Pasang Poppler, tambahkan folder bin ke PATH, atau atur PDFTOPPM_BINARY.',
            ]);

        $this->assertDatabaseMissing('books', ['title' => 'Ebook Tanpa Poppler']);
        $this->assertSame([], Storage::disk('local')->allFiles('ebooks'));
    }

    public function test_admin_can_edit_an_ebook_without_uploading_another_pdf(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        Storage::disk('local')->put('ebooks/current.pdf', '%PDF-1.4 isi contoh');
        $book = Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/current.pdf',
            'pdf_path' => 'ebooks/current.pdf',
            'page_count' => 2,
            'total_pages' => 2,
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->put("/admin/buku/{$book->id}", [
                'category_id' => $book->category_id,
                'type' => 'ebook',
                'title' => 'Judul Diperbarui',
                'author' => $book->author,
            ])
            ->assertRedirect(route('admin.buku.index'));

        $this->assertSame('ebooks/current.pdf', $book->fresh()->pdf_path);
        Storage::disk('local')->assertExists('ebooks/current.pdf');
    }

    public function test_replacing_an_ebook_pdf_removes_the_previous_private_file(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        Storage::disk('local')->put('ebooks/old.pdf', '%PDF-1.4 lama');
        $book = Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/old.pdf',
            'pdf_path' => 'ebooks/old.pdf',
            'page_count' => 1,
            'total_pages' => 1,
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $this->mock(PdfConverter::class, function (MockInterface $mock): void {
            $mock->shouldReceive('toImages')
                ->once()
                ->andReturnUsing(function (string $pdfPath, int $bookId): int {
                    Storage::disk('local')->put("books/{$bookId}/pages/page-1.jpg", 'new page');

                    return 1;
                });
        });
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->put("/admin/buku/{$book->id}", [
                'category_id' => $book->category_id,
                'type' => 'ebook',
                'title' => $book->title,
                'author' => $book->author,
                'file' => UploadedFile::fake()->createWithContent('baru.pdf', '%PDF-1.4 baru'),
            ])
            ->assertRedirect(route('admin.buku.index'));

        $updatedBook = $book->fresh();
        $this->assertNotSame('ebooks/old.pdf', $updatedBook->pdf_path);
        $this->assertSame(1, $updatedBook->total_pages);
        Storage::disk('local')->assertMissing('ebooks/old.pdf');
        Storage::disk('local')->assertExists($updatedBook->pdf_path);
        Storage::disk('local')->assertExists("books/{$book->id}/pages/page-1.jpg");
    }

    public function test_pdf_conversion_failure_keeps_the_existing_ebook_files_unchanged(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        Storage::disk('local')->put('ebooks/old.pdf', '%PDF-1.4 lama');
        $book = Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/old.pdf',
            'pdf_path' => 'ebooks/old.pdf',
            'page_count' => 1,
            'total_pages' => 1,
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        Storage::disk('local')->put("books/{$book->id}/pages/page-1.jpg", 'old page');
        $this->mock(PdfConverter::class, function (MockInterface $mock): void {
            $mock->shouldReceive('toImages')
                ->once()
                ->andThrow(new \RuntimeException('Konversi PDF gagal. Pastikan PDF valid dan Poppler (pdftoppm) terpasang.'));
        });
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->from("/admin/buku/{$book->id}/ubah")
            ->put("/admin/buku/{$book->id}", [
                'category_id' => $book->category_id,
                'type' => 'ebook',
                'title' => $book->title,
                'author' => $book->author,
                'file' => UploadedFile::fake()->createWithContent('baru.pdf', '%PDF-1.4 baru'),
            ])
            ->assertRedirect("/admin/buku/{$book->id}/ubah")
            ->assertSessionHasErrors([
                'file' => 'Konversi PDF gagal. Pastikan PDF valid dan Poppler (pdftoppm) terpasang.',
            ]);

        $this->assertSame('ebooks/old.pdf', $book->fresh()->pdf_path);
        Storage::disk('local')->assertExists('ebooks/old.pdf');
        Storage::disk('local')->assertExists("books/{$book->id}/pages/page-1.jpg");
        $this->assertCount(1, Storage::disk('local')->allFiles('ebooks'));
    }

    public function test_page_urls_are_sorted_by_natural_page_number(): void
    {
        Storage::fake('local');
        $book = Book::factory()->create();
        Storage::disk('local')->put("books/{$book->id}/pages/page-10.jpg", 'page ten');
        Storage::disk('local')->put("books/{$book->id}/pages/page-2.jpg", 'page two');
        Storage::disk('local')->put("books/{$book->id}/pages/page-1.jpg", 'page one');

        $pageNames = array_map(
            fn (string $url): string => basename((string) parse_url($url, PHP_URL_PATH)),
            $book->page_urls,
        );

        $this->assertSame(['page-1.jpg', 'page-2.jpg', 'page-10.jpg'], $pageNames);
        $this->assertSame(
            "/baca/{$book->id}/halaman/page-1.jpg",
            $book->page_urls[0],
        );
    }
}
