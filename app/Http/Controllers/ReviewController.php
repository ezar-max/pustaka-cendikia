<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreReviewRequest;
use App\Models\Book;
use Illuminate\Http\RedirectResponse;

class ReviewController extends Controller
{
    public function store(StoreReviewRequest $request, Book $book): RedirectResponse
    {
        abort_unless(
            $book->is_active
                && $book->type === 'ebook'
                && ($book->pdf_path ?? $book->file_path) !== null,
            404,
        );

        $request->user()->reviews()->updateOrCreate(
            ['book_id' => $book->id],
            $request->validated(),
        );

        return back()->with('success', 'Ulasan buku berhasil disimpan.');
    }
}
