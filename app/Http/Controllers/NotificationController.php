<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(): Response
    {
        $user = request()->user();

        if ($user->isAdmin()) {
            $accounts = User::query()
                ->whereHas('notifications')
                ->with(['notifications' => fn (MorphMany $query) => $query->latest()])
                ->orderBy('username')
                ->paginate(15)
                ->through(fn (User $account): array => [
                    'id' => $account->id,
                    'username' => $account->username,
                    'nis' => $account->nis,
                    'role' => $account->role,
                    'notificationCount' => $account->notifications->count(),
                    'unreadCount' => $account->notifications->whereNull('read_at')->count(),
                    'notifications' => $account->notifications
                        ->groupBy(fn (DatabaseNotification $notification): string => serialize([
                            $notification->type,
                            $notification->data['title'] ?? 'Notifikasi',
                            $notification->data['message'] ?? '',
                            $notification->data['url'] ?? '/dashboard',
                        ]))
                        ->map(function (Collection $group, string $key): array {
                            $notification = $group->first();
                            $url = $notification->data['url'] ?? '/dashboard';

                            return [
                                'id' => hash('sha256', $key),
                                'title' => $notification->data['title'] ?? 'Notifikasi',
                                'message' => $notification->data['message'] ?? '',
                                'url' => match ($url) {
                                    '/dashboard' => '/admin/dashboard',
                                    '/chat-admin' => '/admin/chat',
                                    '/peminjaman' => '/admin/dashboard',
                                    default => $url,
                                },
                                'count' => $group->count(),
                                'unreadCount' => $group->whereNull('read_at')->count(),
                                'createdAt' => $notification->created_at?->toIso8601String(),
                            ];
                        })
                        ->values()
                        ->all(),
                ]);

            return Inertia::render('Notifications/Index', [
                'role' => $user->role,
                'accounts' => $accounts,
            ]);
        }

        return Inertia::render('Notifications/Index', [
            'role' => $user->role,
            'notifications' => $user
                ->notifications()
                ->latest()
                ->paginate(20)
                ->through(fn (DatabaseNotification $notification): array => [
                    'id' => $notification->id,
                    'title' => $notification->data['title'] ?? 'Notifikasi',
                    'message' => $notification->data['message'] ?? '',
                    'url' => match ($notification->data['url'] ?? '/dashboard') {
                        '/peminjaman' => '/koleksi',
                        default => $notification->data['url'] ?? '/dashboard',
                    },
                    'readAt' => $notification->read_at?->toIso8601String(),
                    'createdAt' => $notification->created_at?->toIso8601String(),
                ]),
        ]);
    }

    public function markRead(string $notification): RedirectResponse
    {
        request()->user()->notifications()
            ->findOrFail($notification)
            ->markAsRead();

        return back();
    }

    public function markAllRead(): RedirectResponse
    {
        request()->user()->unreadNotifications()
            ->update(['read_at' => now()]);

        return back()->with('success', 'Semua notifikasi ditandai telah dibaca.');
    }
}
