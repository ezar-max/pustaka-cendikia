import { Head, Link, router } from '@inertiajs/react';
import type { ReactElement } from 'react';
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
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-sm font-semibold text-sky-800">Pembaruan akun</p>
                            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Notifikasi</h1>
                        </div>
                        <button
                            className="min-h-11 rounded-xl border border-sky-200 bg-white/70 px-4 text-sm font-semibold text-sky-900 hover:bg-white"
                            onClick={() => router.post('/notifikasi/baca-semua')}
                            type="button"
                        >
                            Tandai semua dibaca
                        </button>
                    </div>
                    <section className="mt-6 grid gap-3">
                        {notifications.data.map((notification) => (
                            <article className={`glass-card ${notification.readAt ? 'opacity-75' : 'border-sky-300'}`} key={notification.id}>
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h2 className="font-bold text-slate-950">{notification.title}</h2>
                                        <p className="mt-1 text-sm leading-6 text-slate-700">{notification.message}</p>
                                        <time className="mt-2 block text-xs text-slate-500" dateTime={notification.createdAt ?? undefined}>
                                            {notification.createdAt ? new Date(notification.createdAt).toLocaleString('id-ID') : ''}
                                        </time>
                                    </div>
                                    <div className="flex gap-3 text-sm font-semibold">
                                        <Link className="text-sky-800 underline-offset-4 hover:underline" href={notification.url}>Lihat</Link>
                                        {!notification.readAt && (
                                            <button className="text-slate-700 underline-offset-4 hover:underline" onClick={() => router.post(`/notifikasi/${notification.id}/baca`)} type="button">
                                                Tandai dibaca
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                        {notifications.data.length === 0 && <p className="glass-card text-center text-sm text-slate-600">Belum ada notifikasi.</p>}
                    </section>
                    <div className="mt-6"><Pagination links={notifications.links} /></div>
                </main>
            </Layout>
        </>
    );
}
