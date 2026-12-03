import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AdminLayout from '../../Layouts/AdminLayout';

type DashboardProps = {
    stats: {
        physicalTitles: number;
        ebookTitles: number;
        members: number;
        borrowed: number;
        overdue: number;
        waiting: number;
        unreadMessages: number;
    };
    trend: { date: string; ebook: number; fisik: number; total: number }[];
    popularBooks: { title: string; category: string; type: string; reads: number }[];
    popularCategories: { name: string; reads: number }[];
    activeMembers: { username: string; reads: number }[];
    lowStock: { id: number; title: string; stock_available: number }[];
};

export default function AdminDashboard({ stats, trend, popularBooks, popularCategories, activeMembers, lowStock }: DashboardProps): ReactElement {
    const cards = [
        { label: 'Buku fisik', value: stats.physicalTitles, detail: 'Judul dalam koleksi', href: '/admin/buku', tone: 'bg-slate-400' },
        { label: 'Ebook', value: stats.ebookTitles, detail: 'Judul digital', href: '/admin/buku?type=ebook', tone: 'bg-teal-600' },
        { label: 'Anggota aktif', value: stats.members, detail: 'Akun aktif', href: '/admin/pengguna', tone: 'bg-slate-400' },
        { label: 'Sedang dipinjam', value: stats.borrowed, detail: 'Peminjaman berjalan', href: '/admin/peminjaman?status=dipinjam', tone: 'bg-teal-600' },
        { label: 'Terlambat', value: stats.overdue, detail: 'Perlu ditindaklanjuti', href: '/admin/peminjaman?status=dipinjam', tone: 'bg-rose-400' },
        { label: 'Menunggu persetujuan', value: stats.waiting, detail: 'Pengajuan baru', href: '/admin/peminjaman?status=menunggu', tone: 'bg-amber-400' },
        { label: 'Pesan belum dibaca', value: stats.unreadMessages, detail: 'Percakapan anggota', href: '/admin/chat', tone: 'bg-slate-400' },
    ];
    const hasReadingActivity = trend.some((day) => day.total > 0);
    const hasPopularReads = popularBooks.some((book) => book.reads > 0);
    const today = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date());

    return (
        <>
            <Head title="Dashboard admin" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <header className="flex flex-wrap items-end justify-between gap-5">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-800">Ruang administrasi</p>
                            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Dashboard</h1>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                                Ringkasan koleksi dan aktivitas perpustakaan hari ini.
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm shadow-slate-900/[0.02]">
                            <span className="block text-xs font-medium uppercase tracking-wide text-slate-400">Hari ini</span>
                            <span className="mt-1 block font-semibold text-slate-800">{today}</span>
                        </div>
                    </header>
                    <section aria-label="Ringkasan perpustakaan" className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                        {cards.map((card) => (
                            <Link
                                className="group relative min-h-36 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.02] transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md hover:shadow-slate-900/[0.05] focus-visible:outline-teal-700 sm:p-5"
                                href={card.href}
                                key={card.label}
                            >
                                <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${card.tone}`} />
                                <span className="block pl-1">
                                    <span className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 sm:text-sm">{card.label}</span>
                                        <span aria-hidden="true" className="text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500">↗</span>
                                    </span>
                                    <span className="mt-4 block text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{card.value}</span>
                                    <span className="mt-1 block text-xs text-slate-500 sm:text-sm">{card.detail}</span>
                                </span>
                            </Link>
                        ))}
                    </section>
                    <section className="glass-card mt-6 sm:mt-7">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Aktivitas membaca</h2>
                                <p className="mt-1 text-sm text-slate-500">Aktivitas ebook dan buku fisik selama tujuh hari terakhir.</p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">7 hari terakhir</span>
                        </div>
                        {hasReadingActivity ? (
                            <div className="mt-5 h-64 sm:h-72">
                                <ResponsiveContainer height="100%" width="100%">
                                    <LineChart data={trend} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
                                        <CartesianGrid vertical={false} stroke="var(--color-border)" />
                                        <XAxis axisLine={false} dataKey="date" tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
                                        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} width={42} />
                                        <Tooltip
                                            contentStyle={{ border: '1px solid var(--color-border)', borderRadius: 12, boxShadow: '0 8px 24px rgb(22 42 56 / 10%)' }}
                                            cursor={{ stroke: 'var(--color-border)', strokeDasharray: '4 4' }}
                                        />
                                        <Legend align="left" iconType="circle" iconSize={8} wrapperStyle={{ paddingTop: 16, fontSize: 12 }} />
                                        <Line activeDot={{ r: 5, strokeWidth: 0 }} dataKey="ebook" dot={{ r: 3, strokeWidth: 0 }} name="Ebook" stroke="var(--color-primary)" strokeWidth={2.5} type="monotone" />
                                        <Line activeDot={{ r: 5, strokeWidth: 0 }} dataKey="fisik" dot={{ r: 3, strokeWidth: 0 }} name="Buku fisik" stroke="var(--color-accent)" strokeWidth={2.5} type="monotone" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="mt-5 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 text-center">
                                <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg text-slate-400 shadow-sm">—</span>
                                <p className="mt-3 text-sm font-medium text-slate-700">Belum ada aktivitas membaca</p>
                                <p className="mt-1 max-w-sm text-sm text-slate-500">Grafik akan terisi setelah anggota mulai membaca buku atau ebook.</p>
                            </div>
                        )}
                    </section>

                    <div className="mt-6 grid gap-4 xl:grid-cols-2">
                        <section className="glass-card">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Buku terpopuler</h2>
                                    <p className="mt-1 text-sm text-slate-500">Paling banyak dibaca anggota</p>
                                </div>
                                <Link className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-sky-800 transition-colors hover:bg-sky-50" href="/admin/statistik">
                                    Laporan
                                </Link>
                            </div>
                            <ol className="mt-4 divide-y divide-slate-100">
                                {hasPopularReads ? popularBooks.filter((book) => book.reads > 0).map((book, index) => (
                                    <li className="flex items-center justify-between gap-4 py-3.5 text-sm" key={`${book.title}-${index}`}>
                                        <span className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">{index + 1}</span>
                                            <span className="min-w-0">
                                                <span className="block truncate font-medium text-slate-800">{book.title}</span>
                                                <span className="mt-0.5 block text-xs text-slate-500">{book.category}</span>
                                            </span>
                                        </span>
                                        <span className="shrink-0 text-xs font-medium text-slate-600">{book.reads} kali dibaca</span>
                                    </li>
                                )) : <li className="py-8 text-center text-sm text-slate-500">Belum ada aktivitas baca.</li>}
                            </ol>
                        </section>
                        <section className="glass-card">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Kategori populer</h2>
                                <p className="mt-1 text-sm text-slate-500">Aktivitas membaca menurut kategori</p>
                            </div>
                            <ol className="mt-4 divide-y divide-slate-100">
                                {popularCategories.map((category, index) => (
                                    <li className="flex items-center justify-between gap-4 py-3.5 text-sm" key={category.name}>
                                        <span className="flex items-center gap-3 font-medium text-slate-800">
                                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-xs font-semibold text-sky-800">{index + 1}</span>
                                            {category.name}
                                        </span>
                                        <span className="text-xs font-medium text-slate-600">{category.reads} kali dibaca</span>
                                    </li>
                                ))}
                                {popularCategories.length === 0 && <li className="py-8 text-center text-sm text-slate-500">Belum ada aktivitas kategori.</li>}
                            </ol>
                        </section>
                        <section className="glass-card">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Anggota teraktif</h2>
                                <p className="mt-1 text-sm text-slate-500">Anggota dengan aktivitas membaca tertinggi</p>
                            </div>
                            <ol className="mt-4 divide-y divide-slate-100">
                                {activeMembers.map((member, index) => (
                                    <li className="flex items-center justify-between gap-4 py-3.5 text-sm" key={`${member.username}-${index}`}>
                                        <span className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">{member.username.slice(0, 1).toUpperCase()}</span>
                                            <span className="truncate font-medium text-slate-800">{member.username}</span>
                                        </span>
                                        <span className="text-xs font-medium text-slate-600">{member.reads} kali dibaca</span>
                                    </li>
                                ))}
                                {activeMembers.length === 0 && <li className="py-8 text-center text-sm text-slate-500">Belum ada aktivitas anggota.</li>}
                            </ol>
                        </section>
                        <section className="glass-card">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Stok menipis</h2>
                                    <p className="mt-1 text-sm text-slate-500">Buku fisik yang perlu diperiksa</p>
                                </div>
                                {lowStock.length > 0 && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">{lowStock.length} buku</span>}
                            </div>
                            <ul className="mt-4 divide-y divide-slate-100">
                                {lowStock.map((book) => (
                                    <li className="flex items-center justify-between gap-4 py-3.5 text-sm" key={book.id}>
                                        <span className="truncate font-medium text-slate-800">{book.title}</span>
                                        <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">Sisa {book.stock_available}</span>
                                    </li>
                                ))}
                                {lowStock.length === 0 && <li className="py-8 text-center text-sm text-slate-500">Semua stok dalam kondisi cukup.</li>}
                            </ul>
                        </section>
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
