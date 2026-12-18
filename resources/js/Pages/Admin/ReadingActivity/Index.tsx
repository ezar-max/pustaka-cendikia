import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type ReadingActivity = {
    id: number;
    username: string;
    nis: string | null;
    title: string;
    author: string;
    category: string;
    lastPage: number;
    pageCount: number | null;
    progressPercent: number;
    lastReadAt: string | null;
    completedAt: string | null;
};

type Props = {
    activities: { data: ReadingActivity[]; links: PaginationLink[]; total: number };
    filters: { q: string; status: string };
};

const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

export default function AdminReadingActivityIndex({ activities, filters }: Props): ReactElement {
    const [search, setSearch] = useState(filters.q);

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        router.get('/admin/aktivitas-baca', { ...filters, q: search }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const setStatus = (status: string): void => {
        router.get('/admin/aktivitas-baca', { ...filters, status }, { preserveState: true, preserveScroll: true, replace: true });
    };

    return (
        <>
            <Head title="Aktivitas membaca" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        actions={
                            <Link className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50" href="/admin/dashboard">
                                Kembali ke dashboard
                            </Link>
                        }
                        description="Pantau buku yang sedang dibaca dan bacaan yang sudah diselesaikan anggota."
                        eyebrow="Pustaka Cendikia · SMK Negeri 1 Gunung Putri"
                        title="Aktivitas membaca"
                    />

                    <section className="glass-card mt-6">
                        <form className="grid gap-3 md:grid-cols-[minmax(0,1fr)_13rem_auto]" onSubmit={submit}>
                            <label className="sr-only" htmlFor="reading-activity-search">Cari anggota atau judul</label>
                            <input
                                className="control-surface min-h-11"
                                id="reading-activity-search"
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari nama, NIS, judul, atau penulis..."
                                value={search}
                            />
                            <label className="sr-only" htmlFor="reading-activity-status">Filter status membaca</label>
                            <select
                                className="control-surface min-h-11"
                                id="reading-activity-status"
                                onChange={(event) => setStatus(event.target.value)}
                                value={filters.status}
                            >
                                <option value="all">Semua status</option>
                                <option value="currently_reading">Sedang dibaca</option>
                                <option value="completed">Selesai dibaca</option>
                            </select>
                            <button className="min-h-11 rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white transition hover:bg-sky-900" type="submit">
                                Cari aktivitas
                            </button>
                        </form>
                    </section>

                    <section aria-label="Daftar aktivitas membaca" className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                            <div>
                                <h2 className="font-semibold text-slate-950">Catatan bacaan anggota</h2>
                                <p className="mt-1 text-xs text-slate-500">{activities.total} catatan membaca</p>
                            </div>
                        </div>
                        {activities.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3">Anggota</th>
                                            <th className="px-4 py-3">Buku</th>
                                            <th className="px-4 py-3">Progres</th>
                                            <th className="px-4 py-3">Terakhir dibaca</th>
                                            <th className="px-5 py-3 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {activities.data.map((activity) => (
                                            <tr className="transition-colors hover:bg-slate-50/70" key={activity.id}>
                                                <td className="whitespace-nowrap px-5 py-4">
                                                    <p className="font-semibold text-slate-900">{activity.username}</p>
                                                    <p className="mt-0.5 text-xs text-slate-500">{activity.nis ? `NIS ${activity.nis}` : 'Anggota perpustakaan'}</p>
                                                </td>
                                                <td className="max-w-72 px-4 py-4">
                                                    <p className="truncate font-semibold text-slate-800">{activity.title}</p>
                                                    <p className="mt-0.5 truncate text-xs text-slate-500">{activity.author} · {activity.category}</p>
                                                </td>
                                                <td className="min-w-40 px-4 py-4">
                                                    <div className="flex items-center justify-between gap-2 text-xs">
                                                        <span className="text-slate-600">{activity.lastPage}/{activity.pageCount ?? '—'} halaman</span>
                                                        <span className="font-semibold tabular-nums text-slate-900">{activity.progressPercent}%</span>
                                                    </div>
                                                    <div aria-label={`Progres ${activity.title}`} aria-valuemax={100} aria-valuemin={0} aria-valuenow={activity.progressPercent} className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar">
                                                        <span className="block h-full rounded-full bg-sky-700" style={{ width: `${activity.progressPercent}%` }} />
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600">
                                                    {activity.lastReadAt ? dateFormatter.format(new Date(activity.lastReadAt)) : '—'}
                                                </td>
                                                <td className="whitespace-nowrap px-5 py-4 text-right">
                                                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${activity.completedAt ? 'bg-emerald-50 text-emerald-800' : 'bg-sky-50 text-sky-800'}`}>
                                                        {activity.completedAt ? 'Selesai dibaca' : 'Sedang dibaca'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="px-5 py-12 text-center">
                                <p className="font-semibold text-slate-900">Aktivitas tidak ditemukan</p>
                                <p className="mt-1 text-sm text-slate-600">Coba ubah kata kunci atau filter status.</p>
                            </div>
                        )}
                        <div className="border-t border-slate-100 px-4 py-3">
                            <Pagination links={activities.links} />
                        </div>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
