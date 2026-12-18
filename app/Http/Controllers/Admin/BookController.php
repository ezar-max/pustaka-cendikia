<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\BookFilterRequest;
use App\Http\Requests\StoreBookRequest;
use App\Http\Requests\UpdateBookRequest;
use App\Models\Book;
use App\Models\Category;
use App\Services\BookCoverImageOptimizer;
use App\Services\PdfConverter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BookController extends Controller
{
    public function index(BookFilterRequest $request): Response
    {
        $filters = $request->validated();
        $books = Book::query()
            ->with('category:id,name')
            ->when($filters['q'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('title', 'like', "%{$search}%")
                        ->orWhere('author', 'like', "%{$search}%");
                });
            })
            ->when($filters['category'] ?? null, fn (Builder $query, int $categoryId) => $query->where('category_id', $categoryId))
            ->when($filters['type'] ?? null, fn (Builder $query, string $type) => $query->where('type', $type))
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Book $book): array => $this->presentBook($book));

        return Inertia::render('Admin/Books/Index', [
            'books' => $books,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'q' => $filters['q'] ?? '',
                'category' => isset($filters['category']) ? (int) $filters['category'] : null,
                'type' => $filters['type'] ?? '',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Books/Form', [
            'book' => null,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(
        StoreBookRequest $request,
        BookCoverImageOptimizer $coverOptimizer,
        PdfConverter $pdfConverter,
    ): RedirectResponse {
        $data = $request->validated();
        $cover = $data['cover'] ?? null;
        $file = $data['file'] ?? null;
        unset($data['cover'], $data['file'], $data['page_count']);
        $type = $data['type'];

        $coverPath = null;
        $pdfPath = null;
        $bookId = null;
        $saved = false;

        try {
            if ($cover !== null) {
                $storedCoverPath = $cover->store('book-covers', 'public');

                if (! is_string($storedCoverPath)) {
                    throw ValidationException::withMessages([
                        'cover' => 'Sampul gagal disimpan. Silakan coba kembali.',
                    ]);
                }

                $coverPath = $storedCoverPath;
                $data['cover_path'] = $coverPath;
            }

            $data['stock_available'] = $type === 'fisik' ? $data['stock_total'] : null;
            $data['stock_total'] = $type === 'fisik' ? $data['stock_total'] : null;
            $data['shelf_location'] = $type === 'fisik' ? $data['shelf_location'] : null;
            $data['pdf_path'] = null;
            $data['file_path'] = null;
            $data['page_count'] = null;
            $data['total_pages'] = 0;

            if ($file !== null) {
                $storedPdfPath = $file->store('ebooks', 'local');

                if (! is_string($storedPdfPath)) {
                    throw ValidationException::withMessages([
                        'file' => 'File PDF gagal disimpan. Silakan coba kembali.',
                    ]);
                }

                $pdfPath = $storedPdfPath;
                $data['pdf_path'] = $pdfPath;
                $data['file_path'] = $pdfPath;
            }

            $book = DB::transaction(function () use ($data, $pdfConverter, $pdfPath, &$bookId): Book {
                $book = Book::create($data);
                $bookId = $book->id;

                if ($pdfPath !== null) {
                    try {
                        $totalPages = $pdfConverter->toImages(
                            Storage::disk('local')->path($pdfPath),
                            $book->id,
                        );
                    } catch (\RuntimeException $exception) {
                        throw ValidationException::withMessages([
                            'file' => $exception->getMessage(),
                        ]);
                    }

                    $book->update([
                        'page_count' => $totalPages,
                        'total_pages' => $totalPages,
                    ]);
                }

                return $book;
            });
            $saved = true;
        } finally {
            if (! $saved) {
                if ($pdfPath !== null) {
                    Storage::disk('local')->delete($pdfPath);
                }

                if ($coverPath !== null) {
                    Storage::disk('public')->delete($coverPath);
                }

                if ($bookId !== null) {
                    Storage::disk('local')->deleteDirectory("books/{$bookId}/pages");
                }
            }
        }

        if ($coverPath !== null) {
            $coverOptimizer->optimize($coverPath);
        }

        Inertia::flash('bookCreated', 'Buku berhasil ditambahkan.');

        return redirect()->route('admin.buku.index');
    }

    public function edit(Book $book): Response
    {
        return Inertia::render('Admin/Books/Form', [
            'book' => [
                ...$this->presentBook($book->load('category:id,name')),
                'categoryId' => $book->category_id,
                'publisher' => $book->publisher,
                'year' => $book->year,
                'isbn' => $book->isbn,
                'description' => $book->description,
                'stockTotal' => $book->stock_total,
                'stockAvailable' => $book->stock_available,
                'shelfLocation' => $book->shelf_location,
                'pageCount' => $book->total_pages > 0 ? $book->total_pages : $book->page_count,
                'isActive' => $book->is_active,
                'hasFile' => ($book->pdf_path ?? $book->file_path) !== null,
            ],
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(
        UpdateBookRequest $request,
        Book $book,
        BookCoverImageOptimizer $coverOptimizer,
        PdfConverter $pdfConverter,
    ): RedirectResponse {
        $data = $request->validated();
        $cover = $data['cover'] ?? null;
        $file = $data['file'] ?? null;
        unset($data['cover'], $data['file'], $data['page_count']);
        $previousCover = $book->cover_path;
        $previousPdfPath = $book->pdf_path ?? $book->file_path;
        $coverPath = null;
        $pdfPath = null;
        $updated = false;

        try {
            if ($cover !== null) {
                $storedCoverPath = $cover->store('book-covers', 'public');

                if (! is_string($storedCoverPath)) {
                    throw ValidationException::withMessages([
                        'cover' => 'Sampul gagal disimpan. Silakan coba kembali.',
                    ]);
                }

                $coverPath = $storedCoverPath;
                $data['cover_path'] = $coverPath;
            }

            if ($file !== null) {
                $storedPdfPath = $file->store('ebooks', 'local');

                if (! is_string($storedPdfPath)) {
                    throw ValidationException::withMessages([
                        'file' => 'File PDF gagal disimpan. Silakan coba kembali.',
                    ]);
                }

                $pdfPath = $storedPdfPath;
            }

            DB::transaction(function () use ($book, &$data, $pdfConverter, $pdfPath): void {
                $lockedBook = Book::query()->lockForUpdate()->findOrFail($book->id);
                $data['type'] = $lockedBook->type;

                if ($lockedBook->type === 'fisik') {
                    $unavailableCopies = max(0, (int) $lockedBook->stock_total - (int) $lockedBook->stock_available);
                    $stockTotal = (int) $data['stock_total'];

                    if ($stockTotal < $unavailableCopies) {
                        throw ValidationException::withMessages([
                            'stock_total' => 'Stok total tidak boleh lebih kecil dari jumlah buku yang sedang dipinjam.',
                        ]);
                    }

                    $data['stock_total'] = $stockTotal;
                    $data['stock_available'] = $stockTotal - $unavailableCopies;
                    $data['pdf_path'] = null;
                    $data['file_path'] = null;
                    $data['page_count'] = null;
                    $data['total_pages'] = 0;
                } else {
                    $data['stock_total'] = null;
                    $data['stock_available'] = null;
                    $data['shelf_location'] = null;
                    $data['pdf_path'] = $lockedBook->pdf_path ?? $lockedBook->file_path;
                    $data['file_path'] = $data['pdf_path'];

                    if ($pdfPath !== null) {
                        try {
                            $totalPages = $pdfConverter->toImages(
                                Storage::disk('local')->path($pdfPath),
                                $lockedBook->id,
                            );
                        } catch (\RuntimeException $exception) {
                            throw ValidationException::withMessages([
                                'file' => $exception->getMessage(),
                            ]);
                        }

                        $data['pdf_path'] = $pdfPath;
                        $data['file_path'] = $pdfPath;
                        $data['page_count'] = $totalPages;
                        $data['total_pages'] = $totalPages;
                    }
                }

                $lockedBook->update($data);
            });
            $updated = true;
        } finally {
            if (! $updated) {
                if ($pdfPath !== null) {
                    Storage::disk('local')->delete($pdfPath);
                }

                if ($coverPath !== null) {
                    Storage::disk('public')->delete($coverPath);
                }
            }
        }

        if ($coverPath !== null) {
            $coverOptimizer->optimize($coverPath);

            if ($previousCover !== null) {
                $coverOptimizer->deleteVariants($previousCover);
                Storage::disk('public')->delete($previousCover);
            }
        }

        if ($previousPdfPath !== null && $pdfPath !== null) {
            Storage::disk('local')->delete($previousPdfPath);
        }

        return redirect()->route('admin.buku.index')->with('success', 'Data buku berhasil diperbarui.');
    }

    public function deactivate(Book $book): RedirectResponse
    {
        $book->update(['is_active' => false]);

        return back()->with('success', 'Buku berhasil dinonaktifkan.');
    }

    public function destroy(Book $book): RedirectResponse
    {
        $book->delete();

        return redirect()->route('admin.buku.index')->with('success', 'Buku berhasil dihapus dari koleksi.');
    }

    /**
     * @return array<string, mixed>
     */
    private function presentBook(Book $book): array
    {
        $coverImage = $book->coverImage();

        return [
            'id' => $book->id,
            'title' => $book->title,
            'author' => $book->author,
            'category' => $book->category->name,
            'type' => $book->type,
            'stockAvailable' => $book->stock_available,
            'coverUrl' => $coverImage['url'],
            'coverSrcSet' => $coverImage['srcSet'],
            'isActive' => $book->is_active,
        ];
    }
}
