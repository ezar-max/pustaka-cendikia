<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateReadingProgressRequest;
use App\Models\Book;
use App\Models\ReadingLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReaderController extends Controller
{
    public function show(Request $request, Book $book): Response
    {
        abort_unless($book->is_active && $book->type === 'ebook' && $book->file_path !== null, 404);

        $user = $request->user();
        ReadingLog::query()->insertOrIgnore([
            'user_id' => $user->id,
            'book_id' => $book->id,
            'source' => 'ebook',
            'read_date' => today()->toDateString(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $progress = $user->readingProgress()->where('book_id', $book->id)->value('last_page') ?? 1;

        return Inertia::render('Reader', [
            'book' => [
                'id' => $book->id,
                'title' => $book->title,
                'pageCount' => $book->page_count,
            ],
            'lastPage' => (int) $progress,
        ]);
    }

    public function file(Book $book): StreamedResponse
    {
        abort_unless($book->is_active && $book->type === 'ebook' && $book->file_path !== null, 404);
        abort_unless(Storage::disk('local')->exists($book->file_path), 404);

        return Storage::disk('local')->response(
            $book->file_path,
            Str::slug($book->title).'.pdf',
            [
                'Content-Type' => 'application/pdf',
                'X-Content-Type-Options' => 'nosniff',
            ],
            'inline',
        );
    }

    public function updateProgress(UpdateReadingProgressRequest $request, Book $book): RedirectResponse
    {
        $request->user()->readingProgress()->updateOrCreate(
            ['book_id' => $book->id],
            ['last_page' => $request->integer('last_page')],
        );

        return back()->with('success', 'Progres membaca berhasil disimpan.');
    }
}
