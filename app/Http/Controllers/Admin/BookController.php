<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\BookFilterRequest;
use App\Http\Requests\StoreBookRequest;
use App\Http\Requests\UpdateBookRequest;
use App\Models\Book;
use App\Models\Category;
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

    public function store(StoreBookRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $cover = $data['cover'] ?? null;
        $file = $data['file'] ?? null;
        unset($data['cover'], $data['file']);

        if ($cover !== null) {
            $data['cover_path'] = $cover->store('book-covers', 'public');
        }

        if ($data['type'] === 'fisik') {
            $data['stock_available'] = $data['stock_total'];
            $data['file_path'] = null;
        } else {
            $data['stock_total'] = null;
            $data['stock_available'] = null;
            $data['shelf_location'] = null;
            $data['file_path'] = $file->store('ebooks');
        }

        Book::create($data);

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
                'pageCount' => $book->page_count,
                'isActive' => $book->is_active,
                'hasFile' => $book->file_path !== null,
            ],
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(UpdateBookRequest $request, Book $book): RedirectResponse
    {
        $data = $request->validated();
        $cover = $data['cover'] ?? null;
        $file = $data['file'] ?? null;
        unset($data['cover'], $data['file']);
        $previousCover = $book->cover_path;
        $previousFile = $book->file_path;

        if ($cover !== null) {
            $data['cover_path'] = $cover->store('book-covers', 'public');
        }

        DB::transaction(function () use ($book, &$data, $file): void {
            $lockedBook = Book::query()->lockForUpdate()->findOrFail($book->id);
            $activeLoans = $lockedBook->loans()->whereIn('status', ['disetujui', 'dipinjam'])->count();
            $unavailableCopies = $lockedBook->type === 'fisik'
                ? (int) $lockedBook->stock_total - (int) $lockedBook->stock_available
                : 0;

            if ($data['type'] === 'ebook' && $activeLoans > 0) {
                throw ValidationException::withMessages([
                    'type' => 'Jenis buku tidak dapat diubah saat masih ada peminjaman aktif.',
                ]);
            }

            if ($data['type'] === 'fisik') {
                $stockTotal = (int) $data['stock_total'];

                if ($stockTotal < $unavailableCopies) {
                    throw ValidationException::withMessages([
                        'stock_total' => 'Stok total tidak boleh lebih kecil dari jumlah buku yang sedang dipinjam.',
                    ]);
                }

                $data['stock_total'] = $stockTotal;
                $data['stock_available'] = $stockTotal - $unavailableCopies;
                $data['file_path'] = null;
            } else {
                $data['stock_total'] = null;
                $data['stock_available'] = null;
                $data['shelf_location'] = null;

                if ($file !== null) {
                    $data['file_path'] = $file->store('ebooks');
                }
            }

            $lockedBook->update($data);
        });

        if ($cover !== null && $previousCover !== null) {
            Storage::disk('public')->delete($previousCover);
        }

        if ($previousFile !== null && ($file !== null || $data['type'] === 'fisik')) {
            Storage::disk('local')->delete($previousFile);
        }

        return redirect()->route('admin.buku.index')->with('success', 'Data buku berhasil diperbarui.');
    }

    public function deactivate(Book $book): RedirectResponse
    {
        $book->update(['is_active' => false]);

        return back()->with('success', 'Buku berhasil dinonaktifkan.');
    }

    /**
     * @return array<string, mixed>
     */
    private function presentBook(Book $book): array
    {
        return [
            'id' => $book->id,
            'title' => $book->title,
            'author' => $book->author,
            'category' => $book->category->name,
            'type' => $book->type,
            'coverUrl' => $book->cover_path ? Storage::disk('public')->url($book->cover_path) : null,
            'stockTotal' => $book->stock_total,
            'stockAvailable' => $book->stock_available,
            'isActive' => $book->is_active,
        ];
    }
}
