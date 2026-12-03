<?php

use App\Http\Controllers\Admin\ActivityLogController as AdminActivityLogController;
use App\Http\Controllers\Admin\AnnouncementController as AdminAnnouncementController;
use App\Http\Controllers\Admin\BookController as AdminBookController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\ChatController as AdminChatController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\LoanController as AdminLoanController;
use App\Http\Controllers\Admin\SettingsController as AdminSettingsController;
use App\Http\Controllers\Admin\StatisticsController as AdminStatisticsController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\AiChatController;
use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\LoanController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReaderController;
use App\Http\Controllers\ReviewController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome');
})->name('home');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('login.store');
    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('register.store');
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

Route::middleware(['auth', 'role:admin,pengguna'])->group(function (): void {
    Route::get('/notifikasi', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifikasi/baca-semua', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');
    Route::post('/notifikasi/{notification}/baca', [NotificationController::class, 'markRead'])->name('notifications.read');
    Route::get('/profil', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::put('/profil', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profil/kata-sandi', [ProfileController::class, 'updatePassword'])->name('profile.password');
});

Route::middleware(['auth', 'role:pengguna'])->group(function (): void {
    Route::get('/dashboard', [BookController::class, 'index'])->name('dashboard');
    Route::get('/pengumuman', [AnnouncementController::class, 'index'])->name('announcements.index');
    Route::get('/buku/{book}', [BookController::class, 'show'])->name('books.show');
    Route::get('/peminjaman/riwayat', [LoanController::class, 'history'])->name('loans.history');
    Route::get('/peminjaman', [LoanController::class, 'index'])->name('loans.index');
    Route::post('/peminjaman', [LoanController::class, 'store'])->middleware('throttle:10,1')->name('loans.store');
    Route::post('/peminjaman/{loan}/batal', [LoanController::class, 'cancel'])->name('loans.cancel');
    Route::post('/peminjaman/{loan}/perpanjang', [LoanController::class, 'extend'])->name('loans.extend');
    Route::get('/chat-admin', [ChatController::class, 'index'])->name('chat-admin.index');
    Route::post('/chat-admin', [ChatController::class, 'store'])->middleware('throttle:30,1')->name('chat-admin.store');
    Route::get('/chat-ai', [AiChatController::class, 'index'])->name('chat-ai.index');
    Route::post('/chat-ai', [AiChatController::class, 'store'])->middleware('throttle:20,60')->name('chat-ai.store');
    Route::get('/favorit', [FavoriteController::class, 'index'])->name('favorites.index');
    Route::post('/favorit/{book}', [FavoriteController::class, 'store'])->name('favorites.store');
    Route::delete('/favorit/{book}', [FavoriteController::class, 'destroy'])->name('favorites.destroy');
    Route::get('/baca/{book}', [ReaderController::class, 'show'])->name('reader.show');
    Route::get('/baca/{book}/file', [ReaderController::class, 'file'])->name('reader.file');
    Route::post('/baca/{book}/progres', [ReaderController::class, 'updateProgress'])->name('reader.progress');
    Route::post('/buku/{book}/ulasan', [ReviewController::class, 'store'])->name('books.reviews.store');
});

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'role:admin', 'admin.activity'])
    ->group(function (): void {
        Route::get('/dashboard', AdminDashboardController::class)->name('dashboard');
        Route::get('/pengumuman', [AdminAnnouncementController::class, 'index'])->name('pengumuman.index');
        Route::post('/pengumuman', [AdminAnnouncementController::class, 'store'])->name('pengumuman.store');
        Route::put('/pengumuman/{announcement}', [AdminAnnouncementController::class, 'update'])->name('pengumuman.update');
        Route::post('/pengumuman/{announcement}/publish', [AdminAnnouncementController::class, 'publish'])->name('pengumuman.publish');
        Route::delete('/pengumuman/{announcement}', [AdminAnnouncementController::class, 'destroy'])->name('pengumuman.destroy');
        Route::get('/pengaturan', [AdminSettingsController::class, 'index'])->name('pengaturan.index');
        Route::put('/pengaturan', [AdminSettingsController::class, 'update'])->name('pengaturan.update');
        Route::get('/aktivitas', [AdminActivityLogController::class, 'index'])->name('aktivitas.index');
        Route::get('/chat', [AdminChatController::class, 'index'])->name('chat.index');
        Route::get('/chat/{conversation}', [AdminChatController::class, 'show'])->name('chat.show');
        Route::post('/chat/{conversation}', [AdminChatController::class, 'store'])->middleware('throttle:30,1')->name('chat.store');
        Route::get('/statistik', [AdminStatisticsController::class, 'index'])->name('statistik');
        Route::get('/statistik/ekspor', [AdminStatisticsController::class, 'export'])->name('statistik.export');
        Route::get('/buku', [AdminBookController::class, 'index'])->name('buku.index');
        Route::get('/buku/tambah', [AdminBookController::class, 'create'])->name('buku.create');
        Route::post('/buku', [AdminBookController::class, 'store'])->name('buku.store');
        Route::get('/buku/{book}/ubah', [AdminBookController::class, 'edit'])->name('buku.edit');
        Route::put('/buku/{book}', [AdminBookController::class, 'update'])->name('buku.update');
        Route::post('/buku/{book}/nonaktifkan', [AdminBookController::class, 'deactivate'])->name('buku.deactivate');
        Route::get('/peminjaman', [AdminLoanController::class, 'index'])->name('peminjaman.index');
        Route::post('/peminjaman/{loan}/setujui', [AdminLoanController::class, 'approve'])->name('peminjaman.approve');
        Route::post('/peminjaman/{loan}/tolak', [AdminLoanController::class, 'reject'])->name('peminjaman.reject');
        Route::post('/peminjaman/{loan}/diambil', [AdminLoanController::class, 'markPickedUp'])->name('peminjaman.picked-up');
        Route::post('/peminjaman/{loan}/kembalikan', [AdminLoanController::class, 'returnBook'])->name('peminjaman.return');
        Route::post('/peminjaman/{loan}/denda-lunas', [AdminLoanController::class, 'markFinePaid'])->name('peminjaman.fine-paid');
        Route::get('/pengguna', [AdminUserController::class, 'index'])->name('pengguna.index');
        Route::get('/pengguna/tambah', [AdminUserController::class, 'create'])->name('pengguna.create');
        Route::post('/pengguna', [AdminUserController::class, 'store'])->name('pengguna.store');
        Route::get('/pengguna/{user}', [AdminUserController::class, 'show'])->name('pengguna.show');
        Route::get('/pengguna/{user}/ubah', [AdminUserController::class, 'edit'])->name('pengguna.edit');
        Route::put('/pengguna/{user}', [AdminUserController::class, 'update'])->name('pengguna.update');
        Route::post('/pengguna/{user}/status', [AdminUserController::class, 'toggleStatus'])->name('pengguna.status');
        Route::get('/kategori', [AdminCategoryController::class, 'index'])->name('kategori.index');
        Route::post('/kategori', [AdminCategoryController::class, 'store'])->name('kategori.store');
        Route::put('/kategori/{category}', [AdminCategoryController::class, 'update'])->name('kategori.update');
        Route::delete('/kategori/{category}', [AdminCategoryController::class, 'destroy'])->name('kategori.destroy');
    });
