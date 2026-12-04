import { Head, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import AdminLayout from '../../../Layouts/AdminLayout';

type SummaryRow = { period: string; ebook: number; fisik: number; total: number };
type DetailRow = { period: string; title: string; category: string; type: string; count: number };

type StatisticsProps = {
    report: { summary: SummaryRow[]; details: DetailRow[] };
    categories: { id: number; name: string }[];
    filters: { mode: string; from: string; to: string; category: number | null; type: string };
};

const typeLabel = (type: string): string => (type === 'ebook' ? 'Ebook' : 'Buku fisik');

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

    const share = (part: number): string =>
        totals.total > 0 ? `${Math.round((part / totals.total) * 100)}% dari total aktivitas` : 'Belum ada aktivitas pada rentang ini';

    const summaryColumns: DataTableColumn<SummaryRow>[] = [
        {
            key: 'period',
            label: 'Periode',
            render: (row) => <span className="font-semibold text-slate-900 tabular-nums">{row.period}</span>,
        },
        {
            key: 'ebook',
            label: 'Baca ebook',
            align: 'right',
            render: (row) => <span className="tabular-nums">{row.ebook}</span>,
        },
        {
            key: 'fisik',
            label: 'Pinjam fisik',
            align: 'right',
            render: (row) => <span className="tabular-nums">{row.fisik}</span>,
        },
        {
            key: 'total',
            label: 'Total',
            align: 'right',
            render: (row) => <span className="font-semibold text-slate-900 tabular-nums">{row.total}</span>,
        },
    ];

    const detailColumns: DataTableColumn<DetailRow>[] = [
        {
            key: 'period',
            label: 'Periode',
            render: (row) => <span className="text-slate-600 tabular-nums">{row.period}</span>,
        },
        {
            key: 'title',
            label: 'Judul buku',
            render: (row) => <span className="font-semibold text-slate-900">{row.title}</span>,
        },
        {
            key: 'category',
            label: 'Kategori',
            render: (row) => <span className="text-slate-600">{row.category}</span>,
        },
        {
            key: 'type',
            label: 'Jenis',
            render: (row) => (
                <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-200">
                    {typeLabel(row.type)}
                </span>
            ),
        },
        {
            key: 'count',
            label: 'Jumlah',
            align: 'right',
            render: (row) => <span className="font-semibold text-slate-900 tabular-nums">{row.count}</span>,
        },
    ];

    return (
        <>
            <Head title="Statistik perpustakaan" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        actions={
                            <a
                                className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900"
                                href={`/admin/statistik/ekspor?${query}`}
                            >
                                Ekspor Excel
                            </a>
                        }
                        description="Rekap aktivitas baca ebook dan pinjam buku fisik per hari, minggu, atau bulan."
                        eyebrow="Laporan koleksi"
                        title="Statistik baca"
                    />

                    <form
                        className="glass-card mt-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]"
                        onSubmit={submit}
                    >
                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                            Periode
                            <select
                                className="control-surface"
                                onChange={(event) => setCurrentFilters({ ...currentFilters, mode: event.target.value })}
                                value={currentFilters.mode}
                            >
                                <option value="harian">Harian</option>
                                <option value="mingguan">Mingguan</option>
                                <option value="bulanan">Bulanan</option>
                            </select>
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                            Dari tanggal
                            <input
                                className="control-surface"
                                onChange={(event) => setCurrentFilters({ ...currentFilters, from: event.target.value })}
                                type="date"
                                value={currentFilters.from}
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                            Sampai tanggal
                            <input
                                className="control-surface"
                                onChange={(event) => setCurrentFilters({ ...currentFilters, to: event.target.value })}
                                type="date"
                                value={currentFilters.to}
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                            Kategori
                            <select
                                className="control-surface"
                                onChange={(event) =>
                                    setCurrentFilters({ ...currentFilters, category: event.target.value ? Number(event.target.value) : null })
                                }
                                value={currentFilters.category ?? ''}
                            >
                                <option value="">Semua kategori</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                            Jenis buku
                            <select
                                className="control-surface"
                                onChange={(event) => setCurrentFilters({ ...currentFilters, type: event.target.value })}
                                value={currentFilters.type}
                            >
                                <option value="">Semua jenis</option>
                                <option value="ebook">Ebook</option>
                                <option value="fisik">Buku fisik</option>
                            </select>
                        </label>
                        <button
                            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900"
                            type="submit"
                        >
                            Terapkan
                        </button>
                    </form>

                    <section aria-label="Ringkasan statistik" className="mt-6 grid gap-4 sm:grid-cols-3">
                        <article className="glass-card p-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Baca ebook</p>
                            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{totals.ebook}</p>
                            <p className="mt-1.5 text-xs text-slate-500">{share(totals.ebook)}</p>
                        </article>
                        <article className="glass-card p-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pinjam fisik</p>
                            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{totals.fisik}</p>
                            <p className="mt-1.5 text-xs text-slate-500">{share(totals.fisik)}</p>
                        </article>
                        <article className="glass-card p-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total aktivitas</p>
                            <p className="mt-3 text-3xl font-semibold tracking-tight text-sky-800 tabular-nums">{totals.total}</p>
                            <p className="mt-1.5 text-xs text-slate-500">
                                {report.summary.length} periode · {report.details.length} catatan buku
                            </p>
                        </article>
                    </section>

                    <section className="glass-card mt-6 p-6">
                        <div className="border-b border-slate-100 pb-4">
                            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Tren aktivitas baca</h2>
                            <p className="mt-0.5 text-sm text-slate-500">Distribusi aktivitas sesuai filter aktif</p>
                        </div>
                        {report.summary.length > 0 ? (
                            <div className="mt-6 h-72">
                                <ResponsiveContainer height="100%" width="100%">
                                    <BarChart data={report.summary} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
                                        <CartesianGrid stroke="var(--color-highlight)" vertical={false} />
                                        <XAxis axisLine={false} dataKey="period" tick={{ fill: 'var(--color-muted)', fontSize: 12 }} tickLine={false} />
                                        <YAxis allowDecimals={false} axisLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} tickLine={false} width={42} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'var(--color-surface)',
                                                border: '1px solid var(--color-border)',
                                                borderRadius: 12,
                                                boxShadow: '0 10px 30px rgb(15 23 42 / 8%)',
                                                fontSize: 13,
                                            }}
                                            cursor={{ fill: 'var(--color-page)' }}
                                        />
                                        <Legend align="left" iconSize={8} iconType="circle" wrapperStyle={{ paddingTop: 14, fontSize: 12 }} />
                                        <Bar dataKey="ebook" fill="var(--color-primary)" maxBarSize={36} name="Ebook" radius={[6, 6, 0, 0]} />
                                        <Bar dataKey="fisik" fill="var(--color-accent)" maxBarSize={36} name="Buku fisik" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="mt-6 flex min-h-48 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 text-center">
                                <p className="text-sm text-slate-500">Tidak ada aktivitas pada rentang tanggal yang dipilih.</p>
                            </div>
                        )}
                    </section>

                    <section className="mt-6 space-y-3">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Rekap per periode</h2>
                            <p className="text-sm text-slate-500">Ringkasan angka sesuai Sheet 1 file ekspor Excel.</p>
                        </div>
                        <DataTable
                            columns={summaryColumns}
                            emptyMessage="Tidak ada periode untuk ditampilkan pada rentang ini."
                            emptyTitle="Rekap periode kosong"
                            rows={report.summary}
                        />
                    </section>

                    <section className="mt-6 space-y-3">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Detail aktivitas per buku</h2>
                            <p className="text-sm text-slate-500">Rincian per judul buku sesuai Sheet 2 file ekspor Excel.</p>
                        </div>
                        <DataTable
                            columns={detailColumns}
                            emptyMessage="Belum ada detail aktivitas membaca untuk filter ini."
                            emptyTitle="Detail buku kosong"
                            rows={report.details}
                        />
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
