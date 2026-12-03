import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AdminLayout from '../../../Layouts/AdminLayout';

type SummaryRow = { period: string; ebook: number; fisik: number; total: number };
type DetailRow = { period: string; title: string; category: string; type: string; count: number };

type StatisticsProps = {
    report: { summary: SummaryRow[]; details: DetailRow[] };
    categories: { id: number; name: string }[];
    filters: { mode: string; from: string; to: string; category: number | null; type: string };
};

const typeLabel = (type: string): string => type === 'ebook' ? 'Ebook' : 'Buku fisik';

export default function StatisticsIndex({ report, categories, filters }: StatisticsProps): ReactElement {
    const [currentFilters, setCurrentFilters] = useState(filters);
    const totals = report.summary.reduce(
        (result, row) => ({
            ebook: result.ebook + row.ebook,
            fisik: result.fisik + row.fisik,
            total: result.total + row.total,
        }),
        { ebook: 0, fisik: 0, total: 0 },
    );
    const query = new URLSearchParams({
        ...currentFilters,
        category: currentFilters.category?.toString() ?? '',
    }).toString();

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        router.get('/admin/statistik', currentFilters, { preserveState: true, preserveScroll: true, replace: true });
    };

    return (
        <>
            <Head title="Statistik perpustakaan" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <header className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-sky-800">Laporan koleksi</p>
                            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Statistik baca</h1>
                        </div>
                        <a
                            className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900"
                            href={`/admin/statistik/ekspor?${query}`}
                        >
                            Ekspor Excel
                        </a>
                    </header>
                    <form className="glass-card mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6" onSubmit={submit}>
                        <label className="grid gap-1 text-sm font-medium text-slate-700">
                            Periode
                            <select
                                className="min-h-11 rounded-xl border border-sky-200 bg-white/80 px-3"
                                onChange={(event) => setCurrentFilters({ ...currentFilters, mode: event.target.value })}
                                value={currentFilters.mode}
                            >
                                <option value="harian">Harian</option>
                                <option value="mingguan">Mingguan</option>
                                <option value="bulanan">Bulanan</option>
                            </select>
                        </label>
                        <label className="grid gap-1 text-sm font-medium text-slate-700">
                            Dari tanggal
                            <input className="min-h-11 rounded-xl border border-sky-200 bg-white/80 px-3" onChange={(event) => setCurrentFilters({ ...currentFilters, from: event.target.value })} type="date" value={currentFilters.from} />
                        </label>
                        <label className="grid gap-1 text-sm font-medium text-slate-700">
                            Sampai tanggal
                            <input className="min-h-11 rounded-xl border border-sky-200 bg-white/80 px-3" onChange={(event) => setCurrentFilters({ ...currentFilters, to: event.target.value })} type="date" value={currentFilters.to} />
                        </label>
                        <label className="grid gap-1 text-sm font-medium text-slate-700">
                            Kategori
                            <select className="min-h-11 rounded-xl border border-sky-200 bg-white/80 px-3" onChange={(event) => setCurrentFilters({ ...currentFilters, category: event.target.value ? Number(event.target.value) : null })} value={currentFilters.category ?? ''}>
                                <option value="">Semua kategori</option>
                                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                            </select>
                        </label>
                        <label className="grid gap-1 text-sm font-medium text-slate-700">
                            Jenis buku
                            <select className="min-h-11 rounded-xl border border-sky-200 bg-white/80 px-3" onChange={(event) => setCurrentFilters({ ...currentFilters, type: event.target.value })} value={currentFilters.type}>
                                <option value="">Semua jenis</option>
                                <option value="ebook">Ebook</option>
                                <option value="fisik">Buku fisik</option>
                            </select>
                        </label>
                        <button className="min-h-11 self-end rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900" type="submit">
                            Terapkan
                        </button>
                    </form>

                    <section aria-label="Ringkasan statistik" className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-3">
                        {[
                            ['Baca ebook', totals.ebook],
                            ['Pinjam fisik', totals.fisik],
                            ['Total aktivitas', totals.total],
                        ].map(([label, count]) => (
                            <div className="glass-card" key={label}>
                                <p className="text-sm font-medium text-slate-600">{label}</p>
                                <p className="mt-2 text-3xl font-bold text-sky-900">{count}</p>
                            </div>
                        ))}
                    </section>

                    <section className="glass-card mt-5">
                        <h2 className="mb-4 text-lg font-bold text-slate-950">Tren aktivitas baca</h2>
                        {report.summary.length > 0 ? (
                            <div className="h-72">
                                <ResponsiveContainer height="100%" width="100%">
                                    <BarChart data={report.summary}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="period" />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip contentStyle={{ border: '1px solid var(--color-border)', borderRadius: 12 }} />
                                        <Legend />
                                        <Bar dataKey="ebook" fill="var(--color-primary)" name="Ebook" />
                                        <Bar dataKey="fisik" fill="var(--color-accent)" name="Buku fisik" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : <p className="py-12 text-center text-sm text-slate-600">Tidak ada aktivitas pada rentang ini.</p>}
                    </section>

                    <section className="glass-card mt-5">
                        <h2 className="mb-4 text-lg font-bold text-slate-950">Rekap per periode</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[36rem] text-left text-sm">
                                <thead className="border-b border-sky-100 text-slate-500">
                                    <tr><th className="py-3 pr-4">Periode</th><th className="py-3 pr-4">Baca ebook</th><th className="py-3 pr-4">Pinjam fisik</th><th className="py-3">Total</th></tr>
                                </thead>
                                <tbody>
                                    {report.summary.map((row) => (
                                        <tr className="border-b border-sky-50 last:border-0" key={row.period}>
                                            <td className="py-3 pr-4 font-medium text-slate-800">{row.period}</td><td className="py-3 pr-4">{row.ebook}</td><td className="py-3 pr-4">{row.fisik}</td><td className="py-3">{row.total}</td>
                                        </tr>
                                    ))}
                                    {report.summary.length === 0 && <tr><td className="py-8 text-center text-slate-500" colSpan={4}>Tidak ada periode untuk ditampilkan.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="glass-card mt-5">
                        <h2 className="mb-4 text-lg font-bold text-slate-950">Detail aktivitas per buku</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[42rem] text-left text-sm">
                                <thead className="border-b border-sky-100 text-slate-500">
                                    <tr><th className="py-3 pr-4">Periode</th><th className="py-3 pr-4">Judul buku</th><th className="py-3 pr-4">Kategori</th><th className="py-3 pr-4">Jenis</th><th className="py-3">Jumlah</th></tr>
                                </thead>
                                <tbody>
                                    {report.details.map((row, index) => (
                                        <tr className="border-b border-sky-50 last:border-0" key={`${row.period}-${row.title}-${index}`}>
                                            <td className="py-3 pr-4">{row.period}</td><td className="py-3 pr-4 font-medium text-slate-800">{row.title}</td><td className="py-3 pr-4">{row.category}</td><td className="py-3 pr-4">{typeLabel(row.type)}</td><td className="py-3">{row.count}</td>
                                        </tr>
                                    ))}
                                    {report.details.length === 0 && <tr><td className="py-8 text-center text-slate-500" colSpan={5}>Belum ada detail aktivitas.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
