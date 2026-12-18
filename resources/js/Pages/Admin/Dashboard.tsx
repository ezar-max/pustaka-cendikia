import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AdminLayout from '../../Layouts/AdminLayout';

type TrendPoint = {
    period: string;
    started: number;
    completed: number;
    activeReaders: number;
};

type DashboardProps = {
    stats: {
        digitalBooks: number;
        members: number;
        currentlyReading: number;
        completedBooks: number;
        activeReaders: number;
        unreadMessages: number;
    };
    weeklyTrend: TrendPoint[];
    monthlyTrend: TrendPoint[];
    popularBooks: { id: number; title: string; author: string; category: string; readers: number }[];
    recentReading: {
        id: number;
        username: string;
        nis: string | null;
        title: string;
        lastPage: number;
        pageCount: number | null;
        completed: boolean;
        lastReadAt: string | null;
    }[];
};

const numberFormatter = new Intl.NumberFormat('id-ID');
const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

export default function AdminDashboard({
    stats,
    weeklyTrend,
    monthlyTrend,
    popularBooks,
    recentReading,
}: DashboardProps): ReactElement {
    const [period, setPeriod] = useState<'week' | 'month'>('week');
    const trend = period === 'week' ? weeklyTrend : monthlyTrend;
    const metrics = [
        { label: 'Koleksi digital', value: stats.digitalBooks, detail: 'ebook siap dibaca', icon: 'book' },
        { label: 'Anggota aktif', value: stats.members, detail: 'akun siswa dan staf', icon: 'users' },
        { label: 'Sedang dibaca', value: stats.currentlyReading, detail: 'progres belum selesai', icon: 'reading' },
        { label: 'Selesai dibaca', value: stats.completedBooks, detail: 'bacaan yang dituntaskan', icon: 'check' },
    ] as const;

    return (
        <>
            <Head title="Dashboard admin" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl space-y-6">
                    <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-sky-950 to-slate-900 p-6 text-white shadow-xl shadow-sky-950/10 sm:p-8">
                        <div aria-hidden="true" className="absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full border border-white/10" />
                        <div aria-hidden="true" className="absolute -bottom-36 right-1/4 -z-10 h-72 w-72 rounded-full border border-sky-300/10" />
                        <div className="flex flex-wrap items-end justify-between gap-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">Pustaka Cendikia · SMK Negeri 1 Gunung Putri</p>
                                <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Dashboard Perpustakaan Digital</h1>
                                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
                                    Pantau aktivitas membaca siswa dan perkembangan koleksi ebook sekolah.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Link className="inline-flex min-h-11 items-center rounded-xl bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-sky-50" href="/admin/aktivitas-baca">
                                    Aktivitas baca
                                </Link>
                                <Link className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-white transition hover:bg-white/10" href="/admin/buku">
                                    Kelola koleksi
                                </Link>
                            </div>
                        </div>
                    </section>

                    <section aria-label="Ringkasan perpustakaan" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {metrics.map((metric) => (
                            <article className="glass-card flex min-h-32 items-start gap-4 p-5" key={metric.label}>
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-800">
                                    {metric.icon === 'book' && <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v17H7.5A2.5 2.5 0 0 0 5 21.5v-17Z" /><path d="M5 4.5v17M9 6h7M9 9h7" /></svg>}
                                    {metric.icon === 'users' && <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
                                    {metric.icon === 'reading' && <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V5H6.5A2.5 2.5 0 0 0 4 7.5v12Z" /><path d="M4 19.5v-12M8 8h8M8 11h6" /></svg>}
                                    {metric.icon === 'check' && <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>}
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-slate-600">{metric.label}</p>
                                    <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-slate-950">{numberFormatter.format(metric.value)}</p>
                                    <p className="mt-1 text-xs text-slate-500">{metric.detail}</p>
                                </div>
                            </article>
                        ))}
                    </section>

                    <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(18rem,0.8fr)]">
                        <article className="glass-card min-w-0">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">Tren membaca</p>
                                    <h2 className="mt-1 text-lg font-semibold text-slate-950">Aktivitas bacaan</h2>
                                    <p className="mt-1 text-sm text-slate-600">Buku yang mulai dibaca, dituntaskan, dan pembaca aktif.</p>
                                </div>
                                <div aria-label="Pilih periode grafik" className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                                    <button
                                        aria-pressed={period === 'week'}
                                        className={`min-h-9 rounded-lg px-3 text-xs font-semibold transition ${period === 'week' ? 'bg-white text-sky-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                                        onClick={() => setPeriod('week')}
                                        type="button"
                                    >
                                        Minggu
                                    </button>
                                    <button
                                        aria-pressed={period === 'month'}
                                        className={`min-h-9 rounded-lg px-3 text-xs font-semibold transition ${period === 'month' ? 'bg-white text-sky-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                                        onClick={() => setPeriod('month')}
                                        type="button"
                                    >
                                        Bulan
                                    </button>
                                </div>
                            </div>
                            <figure aria-label={`Grafik aktivitas membaca per ${period === 'week' ? 'hari' : 'bulan'}`} className="mt-4 h-72">
                                <ResponsiveContainer height="100%" width="100%">
                                    <BarChart data={trend} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                                        <CartesianGrid stroke="#E8EEF3" vertical={false} />
                                        <XAxis axisLine={false} dataKey="period" tick={{ fill: '#64748B', fontSize: 11 }} tickLine={false} />
                                        <YAxis allowDecimals={false} axisLine={false} tick={{ fill: '#64748B', fontSize: 11 }} tickLine={false} width={34} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#fff', border: '1px solid #D8E5EF', borderRadius: 12, fontSize: 12 }}
                                            formatter={(value, name) => [numberFormatter.format(Number(value)), name]}
                                        />
                                        <Legend />
                                        <Bar dataKey="started" fill="#168AC1" name="Mulai dibaca" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="completed" fill="#16A36A" name="Selesai dibaca" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="activeReaders" fill="#F0B429" name="Pembaca aktif" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                                <figcaption className="sr-only">
                                    {trend.map((item) => `${item.period}: ${item.started} mulai dibaca, ${item.completed} selesai dibaca, ${item.activeReaders} pembaca aktif`).join('; ')}
                                </figcaption>
                            </figure>
                            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                                <span>Pembaca aktif 30 hari terakhir: <strong className="text-slate-900">{numberFormatter.format(stats.activeReaders)}</strong></span>
                                <span>Pesan belum dibaca: <strong className="text-slate-900">{numberFormatter.format(stats.unreadMessages)}</strong></span>
                            </div>
                        </article>

                        <article className="glass-card min-w-0">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">Paling diminati</p>
                                    <h2 className="mt-1 text-lg font-semibold text-slate-950">Buku banyak dibaca</h2>
                                </div>
                                <Link className="inline-flex min-h-10 items-center text-xs font-semibold text-sky-800 hover:text-sky-950" href="/admin/statistik">
                                    Statistik
                                </Link>
                            </div>
                            {popularBooks.length > 0 ? (
                                <ol className="mt-3 divide-y divide-slate-100">
                                    {popularBooks.map((book, index) => (
                                        <li className="flex items-center gap-3 py-3" key={book.id}>
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sm font-semibold tabular-nums text-sky-900">{index + 1}</span>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-slate-900">{book.title}</p>
                                                <p className="mt-0.5 truncate text-xs text-slate-500">{book.author} · {book.category}</p>
                                            </div>
                                            <span className="shrink-0 text-right text-xs font-semibold tabular-nums text-slate-700">{book.readers} pembaca</span>
                                        </li>
                                    ))}
                                </ol>
                            ) : (
                                <p className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-600">Belum ada aktivitas membaca.</p>
                            )}
                        </article>
                    </section>

                    <section className="glass-card overflow-hidden p-0">
                        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 p-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">Pembaca terbaru</p>
                                <h2 className="mt-1 text-lg font-semibold text-slate-950">Aktivitas siswa</h2>
                            </div>
                            <Link className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-sky-800 transition hover:bg-sky-50" href="/admin/aktivitas-baca">
                                Lihat semua aktivitas
                            </Link>
                        </div>
                        {recentReading.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3">Pengguna</th>
                                            <th className="px-4 py-3">Buku</th>
                                            <th className="px-4 py-3">Progres</th>
                                            <th className="px-4 py-3">Terakhir dibaca</th>
                                            <th className="px-5 py-3 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {recentReading.map((item) => (
                                            <tr className="hover:bg-slate-50/70" key={item.id}>
                                                <td className="whitespace-nowrap px-5 py-3.5">
                                                    <p className="font-semibold text-slate-900">{item.username}</p>
                                                    <p className="mt-0.5 text-xs text-slate-500">{item.nis ? `NIS ${item.nis}` : 'Anggota'}</p>
                                                </td>
                                                <td className="max-w-64 truncate px-4 py-3.5 font-medium text-slate-700">{item.title}</td>
                                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600 tabular-nums">{item.lastPage} / {item.pageCount ?? '—'}</td>
                                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{item.lastReadAt ? dateFormatter.format(new Date(item.lastReadAt)) : '—'}</td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.completed ? 'bg-emerald-50 text-emerald-800' : 'bg-sky-50 text-sky-800'}`}>
                                                        {item.completed ? 'Selesai' : 'Sedang dibaca'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="px-5 py-10 text-center text-sm text-slate-600">Aktivitas akan muncul ketika anggota mulai membaca ebook.</p>
                        )}
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
