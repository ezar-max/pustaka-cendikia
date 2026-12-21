import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import AdminLayout from '../../../Layouts/AdminLayout';

type SummaryRow = { period: string; started: number; completed: number; activeReaders: number };
type DetailRow = { id: number; title: string; readers: number; started: number; currentlyReading: number; completed: number };

type StatisticsProps = {
    report: { summary: SummaryRow[]; details: DetailRow[] };
    categories: { id: number; name: string }[];
    filters: { mode: string; from: string; to: string; category: number | null };
};

const numberFormatter = new Intl.NumberFormat('id-ID');

export default function StatisticsIndex({ report, categories, filters }: StatisticsProps): ReactElement {
    const [currentFilters, setCurrentFilters] = useState(filters);
    const totals = report.summary.reduce(
        (result, row) => ({
            started: result.started + row.started,
            completed: result.completed + row.completed,
            activeReaders: result.activeReaders + row.activeReaders,
        }),
        { started: 0, completed: 0, activeReaders: 0 },
    );

    const query = new URLSearchParams({
        mode: currentFilters.mode,
        from: currentFilters.from,
        to: currentFilters.to,
        category: currentFilters.category?.toString() ?? '',
    }).toString();

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        router.get('/admin/statistik', currentFilters, { preserveState: true, preserveScroll: true, replace: true });
    };

    const summaryColumns: DataTableColumn<SummaryRow>[] = [
        { key: 'period', label: 'Periode', render: (row) => <span className="font-semibold text-slate-900 tabular-nums">{row.period}</span> },
        { key: 'started', label: 'Mulai dibaca', align: 'right', render: (row) => <span className="tabular-nums">{row.started}</span> },
        { key: 'completed', label: 'Selesai dibaca', align: 'right', render: (row) => <span className="tabular-nums">{row.completed}</span> },
        { key: 'activeReaders', label: 'Pembaca aktif', align: 'right', render: (row) => <span className="font-semibold tabular-nums text-slate-900">{row.activeReaders}</span> },
    ];

    const detailColumns: DataTableColumn<DetailRow>[] = [
        { key: 'number', label: 'No.', align: 'right', render: (_row, index) => <span className="tabular-nums text-slate-500">{index + 1}</span> },
        {
            key: 'title',
            label: 'Judul buku',
            render: (row) => (
                <Link
                    aria-label={`Lihat pembaca buku ${row.title}`}
                    className="inline-flex min-h-11 flex-col justify-center rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                    href={`/admin/statistik/${row.id}/pembaca?${query}`}
                >
                    <span className="font-semibold text-sky-900 hover:underline">{row.title}</span>
                    <span className="text-xs font-medium text-sky-700">Lihat pembaca</span>
                </Link>
            ),
        },
        { key: 'readers', label: 'Jumlah pembaca', align: 'right', render: (row) => <span className="tabular-nums">{row.readers}</span> },
        { key: 'started', label: 'Mulai membaca', align: 'right', render: (row) => <span className="tabular-nums">{row.started}</span> },
        { key: 'currentlyReading', label: 'Sedang dibaca', align: 'right', render: (row) => <span className="tabular-nums">{row.currentlyReading}</span> },
        { key: 'completed', label: 'Selesai membaca', align: 'right', render: (row) => <span className="font-semibold tabular-nums text-slate-900">{row.completed}</span> },
    ];

    return (
        <>
            <Head title="Statistik membaca" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        description="Lihat judul buku, jumlah pembaca unik, dan status membaca dalam rentang tanggal yang dipilih."
                        eyebrow="Pustaka Cendikia · SMK Negeri 1 Gunung Putri"
                        title="Statistik membaca"
                    />

                    <form className="glass-card mt-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={submit}>
                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                            Periode
                            <select className="control-surface" onChange={(event) => setCurrentFilters({ ...currentFilters, mode: event.target.value })} value={currentFilters.mode}>
                                <option value="harian">Harian</option>
                                <option value="mingguan">Mingguan</option>
                                <option value="bulanan">Bulanan</option>
                            </select>
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                            Dari tanggal
                            <input className="control-surface" onChange={(event) => setCurrentFilters({ ...currentFilters, from: event.target.value })} type="date" value={currentFilters.from} />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                            Sampai tanggal
                            <input className="control-surface" onChange={(event) => setCurrentFilters({ ...currentFilters, to: event.target.value })} type="date" value={currentFilters.to} />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                            Kategori
                            <select
                                className="control-surface"
                                onChange={(event) => setCurrentFilters({ ...currentFilters, category: event.target.value ? Number(event.target.value) : null })}
                                value={currentFilters.category ?? ''}
                            >
                                <option value="">Semua kategori</option>
                                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                            </select>
                        </label>
                        <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-4">
                            <button className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900" type="submit">
                                Terapkan
                            </button>
                            <a className="inline-flex min-h-11 items-center rounded-xl border border-sky-300 bg-white px-5 text-sm font-semibold text-sky-800 shadow-xs transition hover:bg-sky-50" href={`/admin/statistik/ekspor?${query}`}>
                                Ekspor Excel
                            </a>
                        </div>
                    </form>

                    <section className="mt-6 space-y-3">
                        <div>
                            <h2 className="text-base font-semibold text-slate-950 sm:text-lg">Laporan buku</h2>
                            <p className="text-sm text-slate-600">Jumlah pembaca unik dan status membaca. Pilih judul untuk melihat anggota yang membaca.</p>
                        </div>
                        <DataTable columns={detailColumns} emptyMessage="Belum ada buku yang memenuhi filter ini." emptyTitle="Laporan buku kosong" rows={report.details} />
                    </section>

                    <section aria-label="Ringkasan aktivitas membaca" className="mt-5 grid gap-3 sm:grid-cols-3">
                        {[
                            { label: 'Mulai dibaca', value: totals.started, color: 'text-sky-800' },
                            { label: 'Selesai dibaca', value: totals.completed, color: 'text-emerald-700' },
                            { label: 'Pembaca aktif per periode', value: totals.activeReaders, color: 'text-slate-950' },
                        ].map((item) => (
                            <article className="glass-card p-5" key={item.label}>
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</p>
                                <p className={`mt-3 text-3xl font-semibold tracking-tight tabular-nums ${item.color}`}>{numberFormatter.format(item.value)}</p>
                                <p className="mt-1 text-xs text-slate-500">{report.summary.length} periode pada laporan</p>
                            </article>
                        ))}
                    </section>

                    <section className="glass-card mt-5 p-5 sm:p-6">
                        <div>
                            <h2 className="text-base font-semibold text-slate-950 sm:text-lg">Tren membaca</h2>
                            <p className="mt-1 text-sm text-slate-600">Perbandingan buku yang mulai, selesai, dan pembaca aktif pada tiap periode.</p>
                        </div>
                        {report.summary.length > 0 ? (
                            <figure aria-label="Grafik statistik membaca" className="mt-5 h-72">
                                <ResponsiveContainer height="100%" width="100%">
                                    <BarChart data={report.summary} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
                                        <CartesianGrid stroke="#E8EEF3" vertical={false} />
                                        <XAxis axisLine={false} dataKey="period" tick={{ fill: '#64748B', fontSize: 11 }} tickLine={false} />
                                        <YAxis allowDecimals={false} axisLine={false} tick={{ fill: '#64748B', fontSize: 11 }} tickLine={false} width={42} />
                                        <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #D8E5EF', borderRadius: 12, fontSize: 12 }} />
                                        <Legend />
                                        <Bar dataKey="started" fill="#168AC1" maxBarSize={36} name="Mulai dibaca" radius={[5, 5, 0, 0]} />
                                        <Bar dataKey="completed" fill="#16A36A" maxBarSize={36} name="Selesai dibaca" radius={[5, 5, 0, 0]} />
                                        <Bar dataKey="activeReaders" fill="#F0B429" maxBarSize={36} name="Pembaca aktif" radius={[5, 5, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                                <figcaption className="sr-only">
                                    {report.summary.map((row) => `${row.period}: ${row.started} mulai dibaca, ${row.completed} selesai dibaca, ${row.activeReaders} pembaca aktif`).join('; ')}
                                </figcaption>
                            </figure>
                        ) : (
                            <p className="mt-5 rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center text-sm text-slate-600">Tidak ada aktivitas pada rentang tanggal yang dipilih.</p>
                        )}
                    </section>

                    <section className="mt-6 space-y-3">
                        <div>
                            <h2 className="text-base font-semibold text-slate-950 sm:text-lg">Rekap per periode</h2>
                            <p className="text-sm text-slate-600">Jumlah bacaan baru, penyelesaian, dan pembaca aktif unik.</p>
                        </div>
                        <DataTable columns={summaryColumns} emptyMessage="Tidak ada periode untuk ditampilkan." emptyTitle="Rekap periode kosong" rows={report.summary} />
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
