<?php

use App\Http\Controllers\Admin\BookController as AdminBookController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\ChatController as AdminChatController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\ReadingActivityController;
use App\Http\Controllers\Admin\ReadingRankingController as AdminReadingRankingController;
use App\Http\Controllers\Admin\StatisticsController as AdminStatisticsController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordChangeController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\ChatbotController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReaderController;
use App\Http\Controllers\ReadingLibraryController;
use App\Http\Controllers\ReviewController;
use App\Models\Book;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    $catalog = Cache::remember('home.catalog.digital.v1', now()->addMinutes(5), function (): array {
        $featuredBooks = Book::query()
            ->with('category:id,name')
            ->readable()
            ->latest()
            ->limit(8)
            ->get()
            ->map(function (Book $book): array {
                $coverImage = $book->coverImage();

                return [
                    'id' => $book->id,
                    'title' => $book->title,
                    'author' => $book->author,
                    'category' => $book->category->name,
                    'categoryId' => $book->category_id,
                    'type' => $book->type,
                    'coverUrl' => $coverImage['url'],
                    'coverSrcSet' => $coverImage['srcSet'],
                    'fileAvailable' => true,
                ];
            })
            ->values()
            ->all();

        return [
            'featuredBooks' => $featuredBooks,
            'totalBooks' => Book::query()->readable()->count(),
            'ebookCount' => Book::query()
                ->readable()
                ->count(),
        ];
    });

    return Inertia::render('Welcome', [
        'featuredBooks' => $catalog['featuredBooks'],
        'totalBooks' => $catalog['totalBooks'],
        'ebookCount' => $catalog['ebookCount'],
    ]);
})->name('home');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('login.store');
    Route::get('/forgot-password', [PasswordResetLinkController::class, 'create'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('password.email');
    Route::get('/reset-password/{token}', [NewPasswordController::class, 'create'])->name('password.reset');
    Route::post('/reset-password', [NewPasswordController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('password.store');
});

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

Route::middleware('auth')->group(function (): void {
    Route::get('/ganti-password-awal', [PasswordChangeController::class, 'edit'])->name('password.change.edit');
    Route::put('/ganti-password-awal', [PasswordChangeController::class, 'update'])->name('password.change.update');
});

Route::middleware(['auth', 'password.changed', 'role:admin,guru,pengguna'])->group(function (): void {
    Route::get('/notifikasi', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifikasi/baca-semua', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');
    Route::post('/notifikasi/{notification}/baca', [NotificationController::class, 'markRead'])->name('notifications.read');
    Route::get('/profil', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::put('/profil', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profil/kata-sandi', [ProfileController::class, 'updatePassword'])->name('profile.password');
});

Route::middleware(['auth', 'password.changed', 'role:pengguna'])->group(function (): void {
    Route::get('/dashboard', [BookController::class, 'dashboard'])->name('dashboard');
    Route::get('/koleksi', [BookController::class, 'index'])->name('books.index');
    Route::get('/buku/{book}', [BookController::class, 'show'])->name('books.show');
    Route::get('/bacaan', [ReadingLibraryController::class, 'index'])->name('reading-library.index');
    Route::get('/chat-admin', [ChatController::class, 'index'])->name('chat-admin.index');
    Route::post('/chat-admin', [ChatController::class, 'store'])->middleware('throttle:30,1')->name('chat-admin.store');
    Route::get('/chat-ai', [ChatbotController::class, 'index'])->name('chat-ai.index');
    Route::post('/chat-ai', [ChatbotController::class, 'store'])->middleware('throttle:20,60')->name('chat-ai.store');
    Route::post('/chat-ai/message', [ChatbotController::class, 'message'])->middleware('throttle:20,60')->name('chat-ai.message');
    Route::get('/favorit', [FavoriteController::class, 'index'])->name('favorites.index');
    Route::post('/favorit/{book}', [FavoriteController::class, 'store'])->name('favorites.store');
    Route::delete('/favorit/{book}', [FavoriteController::class, 'destroy'])->name('favorites.destroy');
    Route::get('/baca/{book}', [ReaderController::class, 'show'])->name('reader.show');
    Route::get('/baca/{book}/halaman/{page}', [ReaderController::class, 'page'])
        ->where('page', 'page-[0-9]+\.jpg')
        ->name('reader.page');
    Route::get('/baca/{book}/file', [ReaderController::class, 'file'])->name('reader.file');
    Route::post('/baca/{book}/progres', [ReaderController::class, 'updateProgress'])->name('reader.progress');
    Route::post('/baca/{book}/catatan', [ReaderController::class, 'saveNote'])->name('reader.note.save');
    Route::delete('/baca/{book}/catatan/{page}', [ReaderController::class, 'deleteNote'])
        ->whereNumber('page')
        ->name('reader.note.delete');
    Route::post('/buku/{book}/ulasan', [ReviewController::class, 'store'])->name('books.reviews.store');
});

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'password.changed', 'role:admin,guru'])
    ->group(function (): void {
        Route::get('/pengguna', [AdminUserController::class, 'index'])->name('pengguna.index');
        Route::get('/pengguna/tambah', [AdminUserController::class, 'create'])->name('pengguna.create');
        Route::post('/pengguna', [AdminUserController::class, 'store'])->name('pengguna.store');
        Route::get('/pengguna/{user}', [AdminUserController::class, 'show'])->name('pengguna.show');
        Route::get('/pengguna/{user}/ubah', [AdminUserController::class, 'edit'])->name('pengguna.edit');
        Route::put('/pengguna/{user}', [AdminUserController::class, 'update'])->name('pengguna.update');
        Route::post('/pengguna/{user}/status', [AdminUserController::class, 'toggleStatus'])->name('pengguna.status');
    });

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'password.changed', 'role:admin'])
    ->group(function (): void {
        Route::get('/dashboard', AdminDashboardController::class)->name('dashboard');
        Route::get('/chat', [AdminChatController::class, 'index'])->name('chat.index');
        Route::get('/chat/{conversation}', [AdminChatController::class, 'show'])->name('chat.show');
        Route::post('/chat/{conversation}', [AdminChatController::class, 'store'])->middleware('throttle:30,1')->name('chat.store');
        Route::get('/statistik', [AdminStatisticsController::class, 'index'])->name('statistik');
        Route::get('/peringkat', [AdminReadingRankingController::class, 'index'])->name('peringkat');
        Route::get('/peringkat/{user}', [AdminReadingRankingController::class, 'show'])
            ->whereNumber('user')
            ->name('peringkat.show');
        Route::get('/statistik/{book}/pembaca', [AdminStatisticsController::class, 'readers'])
            ->whereNumber('book')
            ->name('statistik.readers');
        Route::get('/statistik/ekspor', [AdminStatisticsController::class, 'export'])->name('statistik.export');
        Route::get('/buku', [AdminBookController::class, 'index'])->name('buku.index');
        Route::get('/buku/tambah', [AdminBookController::class, 'create'])->name('buku.create');
        Route::post('/buku', [AdminBookController::class, 'store'])->name('buku.store');
        Route::get('/buku/{book}/ubah', [AdminBookController::class, 'edit'])->name('buku.edit');
        Route::put('/buku/{book}', [AdminBookController::class, 'update'])->name('buku.update');
        Route::post('/buku/{book}/nonaktifkan', [AdminBookController::class, 'deactivate'])->name('buku.deactivate');
        Route::delete('/buku/{book}', [AdminBookController::class, 'destroy'])->name('buku.destroy');
        Route::get('/aktivitas-baca', [ReadingActivityController::class, 'index'])->name('aktivitas-baca.index');
        Route::get('/kategori', [AdminCategoryController::class, 'index'])->name('kategori.index');
        Route::post('/kategori', [AdminCategoryController::class, 'store'])->name('kategori.store');
        Route::put('/kategori/{category}', [AdminCategoryController::class, 'update'])->name('kategori.update');
        Route::delete('/kategori/{category}', [AdminCategoryController::class, 'destroy'])->name('kategori.destroy');
    });
