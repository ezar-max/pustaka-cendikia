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

type Props = {
    notifications: { data: Notification[]; links: PaginationLink[] };
    role: 'admin' | 'pengguna';
};

export default function NotificationsIndex({ notifications, role }: Props): ReactElement {
    const Layout = role === 'admin' ? AdminLayout : UserLayout;

    return (
        <>
            <Head title="Notifikasi" />
            <Layout>
                <main className="mx-auto max-w-4xl">
                    <AdminPageHeader
                        actions={
                            <button
                                className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
                                onClick={() => router.post('/notifikasi/baca-semua')}
                                type="button"
                            >
                                Tandai semua dibaca
                            </button>
                        }
                        description="Pemberitahuan peminjaman, batas waktu, dan pesan baru yang ditujukan kepada akun Anda."
                        eyebrow="Pembaruan akun"
                        title="Notifikasi"
                    />

                    <section className="mt-6 grid gap-3">
                        {notifications.data.map((notification) => (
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
                        {notifications.data.length === 0 && (
                            <div className="glass-card py-14 text-center">
                                <p className="text-sm font-semibold text-slate-800">Belum ada notifikasi</p>
                                <p className="mt-1 text-sm text-slate-500">Pembaruan penting akan muncul di sini.</p>
                            </div>
                        )}
                    </section>
                    <div className="mt-6">
                        <Pagination links={notifications.links} />
                    </div>
                </main>
            </Layout>
        </>
    );
}
