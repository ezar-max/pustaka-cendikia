import { Head, Link, router } from '@inertiajs/react';
import type { ReactElement } from 'react';
import AdminPageHeader from '../../Components/AdminPageHeader';
import Pagination, { type PaginationLink } from '../../Components/Pagination';
import AdminLayout from '../../Layouts/AdminLayout';
import UserLayout from '../../Layouts/UserLayout';

type Notification = {
    id: string;
    title: string;
    message: string;
    url: string;
    readAt: string | null;
    createdAt: string | null;
};

type GroupedNotification = {
    id: string;
    title: string;
    message: string;
    url: string;
    count: number;
    unreadCount: number;
    createdAt: string | null;
};

type AccountNotifications = {
    id: number;
    username: string;
    nis: string | null;
    role: 'admin' | 'pengguna';
    notificationCount: number;
    unreadCount: number;
    notifications: GroupedNotification[];
};

type Props = {
    notifications?: { data: Notification[]; links: PaginationLink[] };
    accounts?: { data: AccountNotifications[]; links: PaginationLink[] };
    role: 'admin' | 'pengguna';
};

export default function NotificationsIndex({ accounts, notifications, role }: Props): ReactElement {
    const Layout = role === 'admin' ? AdminLayout : UserLayout;

    return (
        <>
            <Head title="Notifikasi" />
            <Layout>
                <main className="mx-auto max-w-4xl">
                    <AdminPageHeader
                        actions={role === 'pengguna' ? (
                            <button
                                className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
                                onClick={() => router.post('/notifikasi/baca-semua')}
                                type="button"
                            >
                                Tandai semua dibaca
                            </button>
                        ) : undefined}
                        description={role === 'admin'
                            ? 'Notifikasi akun dikelompokkan berdasarkan akun dan isi notifikasi yang sama.'
                            : 'Pemberitahuan peminjaman, batas waktu, dan pesan baru yang ditujukan kepada akun Anda.'}
                        eyebrow="Pembaruan akun"
                        title="Notifikasi"
                    />

                    {role === 'admin' ? (
                        <>
                            <section aria-label="Notifikasi berdasarkan akun" className="mt-6 grid gap-3">
                                {(accounts?.data ?? []).map((account) => (
                                    <details className="glass-card group p-0" key={account.id}>
                                        <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                                            <span className="min-w-0">
                                                <span className="flex flex-wrap items-center gap-2">
                                                    <span className="truncate text-base font-semibold text-slate-900">{account.username}</span>
                                                    <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800">
                                                        {account.role === 'admin' ? 'Admin' : 'Pengguna'}
                                                    </span>
                                                </span>
                                                <span className="mt-1 block text-xs text-slate-500">
                                                    {account.nis ? `NIS ${account.nis} · ` : ''}
                                                    {account.notificationCount} notifikasi
                                                    {account.unreadCount > 0 ? ` · ${account.unreadCount} belum dibaca` : ' · semua dibaca'}
                                                </span>
                                            </span>
                                            <svg
                                                aria-hidden="true"
                                                className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="1.8"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="m6 9 6 6 6-6" />
                                            </svg>
                                        </summary>
                                        <div className="grid gap-3 border-t border-slate-200/70 p-4 sm:p-5">
                                            {account.notifications.map((notification) => (
                                                <article
                                                    className={`rounded-xl border border-slate-200/80 bg-white p-4 ${
                                                        notification.unreadCount > 0 ? 'border-l-4 border-l-accent' : 'opacity-85'
                                                    }`}
                                                    key={notification.id}
                                                >
                                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="text-sm font-semibold text-slate-900">{notification.title}</h3>
                                                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                                                    {notification.count} notifikasi
                                                                </span>
                                                                {notification.unreadCount > 0 && (
                                                                    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                                                                        {notification.unreadCount} belum dibaca
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="mt-1.5 text-sm leading-6 text-slate-600">{notification.message}</p>
                                                            <time
                                                                className="mt-2 block text-xs text-slate-400 tabular-nums"
                                                                dateTime={notification.createdAt ?? undefined}
                                                            >
                                                                {notification.createdAt
                                                                    ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(
                                                                          new Date(notification.createdAt),
                                                                      )
                                                                    : ''}
                                                            </time>
                                                        </div>
                                                        <Link
                                                            className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                                            href={notification.url}
                                                        >
                                                            Lihat
                                                        </Link>
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    </details>
                                ))}
                                {(accounts?.data.length ?? 0) === 0 && (
                                    <div className="glass-card py-14 text-center">
                                        <p className="text-sm font-semibold text-slate-800">Belum ada notifikasi</p>
                                        <p className="mt-1 text-sm text-slate-500">Notifikasi akun akan muncul di sini.</p>
                                    </div>
                                )}
                            </section>
                            <div className="mt-6">
                                <Pagination links={accounts?.links ?? []} />
                            </div>
                        </>
                    ) : (
                        <>
                            <section className="mt-6 grid gap-3">
                                {(notifications?.data ?? []).map((notification) => (
                                    <article
                                        className={`glass-card p-5 transition ${
                                            notification.readAt ? 'bg-white/75 opacity-80' : 'border-l-4 border-l-accent'
                                        }`}
                                        key={notification.id}
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    {!notification.readAt && (
                                                        <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                                                    )}
                                                    <h2 className="text-base font-semibold text-slate-900">{notification.title}</h2>
                                                </div>
                                                <p className="mt-1.5 text-sm leading-6 text-slate-600">{notification.message}</p>
                                                <time
                                                    className="mt-2 block text-xs text-slate-400 tabular-nums"
                                                    dateTime={notification.createdAt ?? undefined}
                                                >
                                                    {notification.createdAt
                                                        ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(
                                                              new Date(notification.createdAt),
                                                          )
                                                        : ''}
                                                </time>
                                            </div>
                                            <div className="flex shrink-0 flex-wrap gap-2">
                                                <Link
                                                    className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                                    href={notification.url}
                                                >
                                                    Lihat
                                                </Link>
                                                {!notification.readAt && (
                                                    <button
                                                        className="inline-flex min-h-9 items-center rounded-lg bg-sky-800 px-3 text-xs font-semibold text-white transition hover:bg-sky-900"
                                                        onClick={() => router.post(`/notifikasi/${notification.id}/baca`)}
                                                        type="button"
                                                    >
                                                        Tandai dibaca
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </article>
                                ))}
                                {(notifications?.data.length ?? 0) === 0 && (
                                    <div className="glass-card py-14 text-center">
                                        <p className="text-sm font-semibold text-slate-800">Belum ada notifikasi</p>
                                        <p className="mt-1 text-sm text-slate-500">Pembaruan penting akan muncul di sini.</p>
                                    </div>
                                )}
                            </section>
                            <div className="mt-6">
                                <Pagination links={notifications?.links ?? []} />
                            </div>
                        </>
                    )}
                </main>
            </Layout>
        </>
    );
}
