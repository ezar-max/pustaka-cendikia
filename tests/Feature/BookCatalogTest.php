<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BookCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_catalog_search_only_returns_active_matching_books(): void
    {
        $user = User::factory()->create();
        $matchingBook = Book::factory()->create(['title' => 'Sejarah Nusantara']);
        Book::factory()->create(['title' => 'Kumpulan Cerita', 'is_active' => false]);

        $this->actingAs($user)
            ->get('/koleksi?q=Sejarah')
            ->assertOk()
            ->assertSee('Sejarah Nusantara')
            ->assertDontSee('Kumpulan Cerita');

        $this->assertSame('Sejarah Nusantara', $matchingBook->fresh()->title);
    }

    public function test_dashboard_and_full_book_catalog_are_separate_pages(): void
    {
        $user = User::factory()->create();
        Book::factory()->count(2)->create(['is_active' => true]);
        Book::factory()->create(['is_active' => false]);

        $this->actingAs($user)->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('totalBooks', 2)
                ->has('popularBooks', 2));

        $this->get('/koleksi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Books/Index')
                ->where('books.total', 2)
                ->has('books.data', 2));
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
            ->assertRedirect(route('admin.buku.index'))
            ->assertInertiaFlash('bookCreated', 'Buku berhasil ditambahkan.')
            ->assertSessionMissing('success');

        $this->assertDatabaseHas('books', [
            'title' => 'Buku Baru',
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
        Storage::disk('local')->assertExists($book->file_path);
        $this->assertNull($book->stock_available);
    }
}
