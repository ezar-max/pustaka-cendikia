<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateReadingProgressRequest;
use App\Models\Book;
use App\Models\ReadingLog;
use App\Models\ReadingNote;
use App\Models\ReadingProgress;
use App\Services\PdfConverter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReaderController extends Controller
{
    public function show(Request $request, Book $book, PdfConverter $pdfConverter): Response
    {
        $pdfPath = $book->pdf_path ?? $book->file_path;
        abort_unless($book->is_active && $book->type === 'ebook' && $pdfPath !== null, 404);
        abort_unless(Storage::disk('local')->exists($pdfPath), 404);

        $pageUrls = $book->page_urls;
        $conversionError = null;

        if ($pageUrls === []) {
            // Konversi file lama saat pertama kali dibaca agar koleksi yang sudah ada tetap tersedia.
            $totalPages = null;

            try {
                $totalPages = $pdfConverter->toImages(
                    Storage::disk('local')->path($pdfPath),
                    $book->id,
                );
            } catch (RuntimeException) {
                $conversionError = 'Halaman PDF belum dapat dibuat. Hubungi admin untuk memeriksa file dan instalasi Poppler.';
            }

            if ($totalPages !== null) {
                $book->update([
                    'pdf_path' => $pdfPath,
                    'file_path' => $pdfPath,
                    'page_count' => $totalPages,
                    'total_pages' => $totalPages,
                ]);
                $pageUrls = $book->page_urls;
            }
        }

        $pageCount = max((int) $book->total_pages, (int) $book->page_count, count($pageUrls));

        $user = $request->user();
        ReadingLog::query()->insertOrIgnore([
            'user_id' => $user->id,
            'book_id' => $book->id,
            'source' => 'ebook',
            'read_date' => today()->toDateString(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        ReadingProgress::query()->insertOrIgnore([
            'user_id' => $user->id,
            'book_id' => $book->id,
            'last_page' => 1,
            'started_at' => now(),
            'last_read_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $progress = $user->readingProgress()
            ->where('book_id', $book->id)
            ->firstOrFail();
        $progress->update(['last_read_at' => now()]);
        $book->loadMissing('category:id,name');
        $coverImage = $book->coverImage();

        return Inertia::render('Reader', [
            'book' => [
                'id' => $book->id,
                'title' => $book->title,
                'pageCount' => $pageCount,
                'pageUrls' => $pageUrls,
                'category' => $book->category?->name,
                'coverUrl' => $coverImage['url'],
            ],
            'conversionError' => $conversionError,
            'lastPage' => min(max((int) $progress->last_page, 1), max($pageCount, 1)),
            'completedAt' => $progress->completed_at?->toIso8601String(),
            'readingNotes' => $user->readingNotes()
                ->where('book_id', $book->id)
                ->orderBy('page')
                ->get(['page', 'is_bookmarked', 'note'])
                ->map(fn (ReadingNote $note): array => [
                    'page' => $note->page,
                    'isBookmarked' => $note->is_bookmarked,
                    'note' => $note->note,
                ])
                ->values(),
        ]);
    }

    public function saveNote(Request $request, Book $book): RedirectResponse
    {
        abort_unless($book->is_active && $book->type === 'ebook', 404);

        $pageCount = max((int) $book->total_pages, (int) $book->page_count);
        $validated = $request->validate([
            'page' => ['required', 'integer', 'min:1', "max:{$pageCount}"],
            'note' => ['nullable', 'string', 'max:2000'],
            'is_bookmarked' => ['sometimes', 'boolean'],
        ]);

        ReadingNote::query()->updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'book_id' => $book->id,
                'page' => $validated['page'],
            ],
            [
                'is_bookmarked' => $request->boolean('is_bookmarked', true),
                'note' => $validated['note'] ?? null,
            ],
        );

        return back()->with('success', 'Bookmark dan catatan halaman berhasil disimpan.');
    }

    public function deleteNote(Request $request, Book $book, int $page): RedirectResponse
    {
        abort_unless($book->is_active && $book->type === 'ebook', 404);

        $request->user()->readingNotes()
            ->where('book_id', $book->id)
            ->where('page', $page)
            ->delete();

        return back()->with('success', 'Catatan halaman berhasil dihapus.');
    }

    public function file(Book $book): StreamedResponse
    {
        $pdfPath = $book->pdf_path ?? $book->file_path;
        abort_unless($book->is_active && $book->type === 'ebook' && $pdfPath !== null, 404);
        abort_unless(Storage::disk('local')->exists($pdfPath), 404);

        return Storage::disk('local')->response(
            $pdfPath,
            Str::slug($book->title).'.pdf',
            [
                'Content-Type' => 'application/pdf',
                'X-Content-Type-Options' => 'nosniff',
            ],
            'inline',
        );
    }

    public function page(Book $book, string $page): StreamedResponse
    {
        abort_unless($book->is_active && $book->type === 'ebook', 404);
        abort_unless(preg_match('/\Apage-\d+\.jpg\z/i', $page) === 1, 404);

        $pagePath = "books/{$book->getKey()}/pages/{$page}";
        abort_unless(Storage::disk('local')->exists($pagePath), 404);

        return Storage::disk('local')->response(
            $pagePath,
            $page,
            [
                'Content-Type' => 'image/jpeg',
                'X-Content-Type-Options' => 'nosniff',
            ],
            'inline',
        );
    }

    public function updateProgress(UpdateReadingProgressRequest $request, Book $book): RedirectResponse
    {
        $justCompleted = DB::transaction(function () use ($request, $book): bool {
            $user = $request->user();
            $completed = $request->boolean('completed');
            $pageCount = max((int) $book->total_pages, (int) $book->page_count);
            $lastPage = $completed && $pageCount > 0
                ? $pageCount
                : $request->integer('last_page');
            $progress = ReadingProgress::query()
                ->where('user_id', $user->id)
                ->where('book_id', $book->id)
                ->lockForUpdate()
                ->first();

            if ($progress === null) {
                $progress = ReadingProgress::query()->create([
                    'user_id' => $user->id,
                    'book_id' => $book->id,
                    'last_page' => $lastPage,
                    'started_at' => now(),
                    'last_read_at' => now(),
                ]);
            } else {
                $progress->update([
                    'last_page' => $lastPage,
                    'last_read_at' => now(),
                ]);
            }

            if ($request->boolean('completed') && $progress->completed_at === null) {
                $progress->update(['completed_at' => now()]);

                return true;
            }

            return false;
        });

        return $justCompleted
            ? back()->with('success', 'Buku berhasil ditandai selesai dibaca.')
            : back();
    }
}
