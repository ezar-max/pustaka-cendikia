<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Favorite;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FavoriteController extends Controller
{
    public function index(Request $request): Response
    {
        $favorites = Favorite::query()
            ->where('user_id', $request->user()->id)
            ->whereHas('book', fn ($query) => $query->readable())
            ->with('book.category:id,name')
            ->latest()
            ->paginate(12)
            ->through(function (Favorite $favorite): array {
                $coverImage = $favorite->book->coverImage();

                return [
                    'id' => $favorite->book->id,
                    'title' => $favorite->book->title,
                    'author' => $favorite->book->author,
                    'category' => $favorite->book->category->name,
                    'categoryId' => $favorite->book->category_id,
                    'type' => 'ebook',
                    'coverUrl' => $coverImage['url'],
                    'coverSrcSet' => $coverImage['srcSet'],
                    'fileAvailable' => true,
                ];
            });

        return Inertia::render('Favorites/Index', ['books' => $favorites]);
    }

    public function store(Request $request, Book $book): RedirectResponse
    {
        abort_unless($book->is_active && $book->type === 'ebook' && ($book->pdf_path ?? $book->file_path) !== null, 404);

        Favorite::query()->createOrFirst([
            'user_id' => $request->user()->id,
            'book_id' => $book->id,
        ]);

        return back()->with('success', 'Buku ditambahkan ke favorit.');
    }

    public function destroy(Request $request, Book $book): RedirectResponse
    {
        Favorite::query()
            ->where('user_id', $request->user()->id)
            ->where('book_id', $book->id)
            ->delete();

        return back()->with('success', 'Buku dihapus dari favorit.');
    }
}
