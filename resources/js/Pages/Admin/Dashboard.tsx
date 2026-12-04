import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AdminPageHeader from '../../Components/AdminPageHeader';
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

export default function AdminDashboard({
    stats,
    trend,
    popularBooks,
    popularCategories,
    activeMembers,
    lowStock,
}: DashboardProps): ReactElement {
    const coreCards = [
        { label: 'Buku fisik', value: stats.physicalTitles, detail: 'Judul cetak aktif', href: '/admin/buku?type=fisik' },
        { label: 'Ebook', value: stats.ebookTitles, detail: 'Judul digital aktif', href: '/admin/buku?type=ebook' },
        { label: 'Anggota aktif', value: stats.members, detail: 'Akun anggota terdaftar', href: '/admin/pengguna?role=pengguna&status=aktif' },
        { label: 'Sedang dipinjam', value: stats.borrowed, detail: 'Sirkulasi buku berjalan', href: '/admin/peminjaman?status=dipinjam' },
    ];

    const attentionCards = [
        {
            label: 'Menunggu persetujuan',
            value: stats.waiting,
            detail: 'Pengajuan pinjam baru',
            href: '/admin/peminjaman?status=menunggu',
            statusText: stats.waiting > 0 ? 'Perlu ditinjau' : 'Terkendali',
            tone: stats.waiting > 0 ? 'bg-accent/15 text-accent-foreground ring-accent/25' : 'bg-slate-100 text-slate-600 ring-slate-500/15',
            dot: stats.waiting > 0 ? 'bg-accent' : 'bg-slate-400',
        },
        {
            label: 'Peminjaman terlambat',
            value: stats.overdue,
            detail: 'Melewati jatuh tempo',
            href: '/admin/peminjaman?status=dipinjam',
            statusText: stats.overdue > 0 ? 'Perlu tindak lanjut' : 'Tidak ada',
            tone: stats.overdue > 0 ? 'bg-status-overdue/10 text-status-overdue ring-status-overdue/20' : 'bg-slate-100 text-slate-600 ring-slate-500/15',
            dot: stats.overdue > 0 ? 'bg-status-overdue' : 'bg-slate-400',
        },
        {
            label: 'Pesan belum dibaca',
            value: stats.unreadMessages,
            detail: 'Percakapan dari anggota',
            href: '/admin/chat',
            statusText: stats.unreadMessages > 0 ? 'Perlu balasan' : 'Semua terbaca',
            tone: stats.unreadMessages > 0 ? 'bg-sky-50 text-sky-800 ring-sky-700/20' : 'bg-slate-100 text-slate-600 ring-slate-500/15',
            dot: stats.unreadMessages > 0 ? 'bg-sky-600' : 'bg-slate-400',
        },
    ];

    const hasReadingActivity = trend.some((day) => day.total > 0);
    const totalTrendEbook = trend.reduce((sum, day) => sum + day.ebook, 0);
    const totalTrendPhysical = trend.reduce((sum, day) => sum + day.fisik, 0);
    const popularBooksWithReads = popularBooks.filter((book) => book.reads > 0);
    const maxCategoryReads = Math.max(1, ...popularCategories.map((category) => category.reads));
    const maxMemberReads = Math.max(1, ...activeMembers.map((member) => member.reads));
    const today = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date());

    return (
        <>
            <Head title="Dashboard admin" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        actions={
                            <>
                                <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-right shadow-xs">
                                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">Hari ini</span>
                                    <span className="block text-xs font-semibold text-slate-700 sm:text-sm">{today}</span>
                                </div>
                                <Link
                                    className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900"
                                    href="/admin/statistik"
                                >
                                    Lihat statistik
                                </Link>
                            </>
                        }
                        description="Ringkasan koleksi, sirkulasi peminjaman, dan hal yang membutuhkan perhatian hari ini."
                        eyebrow="Ruang administrasi"
                        title="Dashboard"
                    />

                    <section aria-label="Ringkasan koleksi dan sirkulasi" className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                        {coreCards.map((card) => (
                            <Link
                                className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300 hover:shadow-md hover:shadow-slate-900/[0.04]"
                                href={card.href}
                                key={card.label}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{card.label}</span>
                                    <span className="text-xs font-semibold text-sky-700 opacity-0 transition-opacity group-hover:opacity-100">
                                        Kelola
                                    </span>
                                </div>
                                <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
                                    {card.value}
                                </p>
                                <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">{card.detail}</p>
                            </Link>
                        ))}
                    </section>

                    <section aria-label="Tindakan yang perlu diperhatikan" className="mt-4 grid gap-4 sm:grid-cols-3">
                        {attentionCards.map((card) => (
                            <Link
                                className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300 hover:shadow-md hover:shadow-slate-900/[0.04]"
                                href={card.href}
                                key={card.label}
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-800">{card.label}</p>
                                    <p className="mt-0.5 text-xs text-slate-500">{card.detail}</p>
                                    <span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${card.tone}`}>
                                        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${card.dot}`} />
                                        {card.statusText}
                                    </span>
                                </div>
                                <span className="shrink-0 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                                    {card.value}
                                </span>
                            </Link>
                        ))}
                    </section>

                    <section className="glass-card mt-6 p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Tren aktivitas membaca</h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Perbandingan pembacaan ebook dan pengambilan buku fisik dalam 7 hari terakhir.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 tabular-nums">
                                <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                                    Ebook: <strong className="font-semibold text-slate-900">{totalTrendEbook}</strong>
                                </span>
                                <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                                    Fisik: <strong className="font-semibold text-slate-900">{totalTrendPhysical}</strong>
                                </span>
                            </div>
                        </div>
                        {hasReadingActivity ? (
                            <div className="mt-6 h-64 sm:h-72">
                                <ResponsiveContainer height="100%" width="100%">
                                    <LineChart data={trend} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
                                        <CartesianGrid stroke="var(--color-highlight)" vertical={false} />
                                        <XAxis axisLine={false} dataKey="date" tick={{ fill: 'var(--color-muted)', fontSize: 12 }} tickLine={false} />
                                        <YAxis allowDecimals={false} axisLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} tickLine={false} width={42} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'var(--color-surface)',
                                                border: '1px solid var(--color-border)',
                                                borderRadius: 12,
                                                boxShadow: '0 10px 30px rgb(15 23 42 / 8%)',
                                                fontSize: 13,
                                            }}
                                            cursor={{ stroke: 'var(--color-muted)', strokeDasharray: '4 4' }}
                                        />
                                        <Legend align="left" iconSize={8} iconType="circle" wrapperStyle={{ paddingTop: 14, fontSize: 12 }} />
                                        <Line activeDot={{ r: 5, strokeWidth: 0 }} dataKey="ebook" dot={{ r: 3, strokeWidth: 0 }} name="Ebook" stroke="var(--color-primary)" strokeWidth={2.5} type="monotone" />
                                        <Line activeDot={{ r: 5, strokeWidth: 0 }} dataKey="fisik" dot={{ r: 3, strokeWidth: 0 }} name="Buku fisik" stroke="var(--color-accent)" strokeWidth={2.5} type="monotone" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="mt-6 flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 text-center">
                                <p className="text-sm font-semibold text-slate-700">Belum ada aktivitas membaca dalam 7 hari terakhir</p>
                                <p className="mt-1 max-w-sm text-sm text-slate-500">
                                    Grafik akan terisi otomatis setelah anggota membuka ebook atau mengambil buku fisik.
                                </p>
                            </div>
                        )}
                    </section>

                    <div className="mt-6 grid gap-5 xl:grid-cols-2">
                        <section className="glass-card p-6">
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900">10 buku terpopuler</h2>
                                    <p className="mt-0.5 text-sm text-slate-500">Judul dengan jumlah pembacaan terbanyak</p>
                                </div>
                                <Link
                                    className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                    href="/admin/statistik"
                                >
                                    Laporan
                                </Link>
                            </div>
                            <ol className="mt-2 divide-y divide-slate-100">
                                {popularBooksWithReads.length > 0 ? popularBooksWithReads.map((book, index) => (
                                    <li className="flex items-center justify-between gap-4 py-3 text-sm" key={`${book.title}-${index}`}>
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600 tabular-nums">
                                                {String(index + 1).padStart(2, '0')}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate font-medium text-slate-900">{book.title}</p>
                                                <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                                                    <span className="truncate">{book.category}</span>
                                                    <span aria-hidden="true">·</span>
                                                    <span>{book.type === 'ebook' ? 'Ebook' : 'Fisik'}</span>
                                                </p>
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums ring-1 ring-inset ring-slate-200/80">
                                            {book.reads} kali
                                        </span>
                                    </li>
                                )) : (
                                    <li className="py-10 text-center text-sm text-slate-500">Belum ada aktivitas baca tercatat.</li>
                                )}
                            </ol>
                        </section>

                        <section className="glass-card p-6">
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900">Kategori populer</h2>
                                    <p className="mt-0.5 text-sm text-slate-500">Distribusi minat baca per klasifikasi</p>
                                </div>
                                <Link
                                    className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                    href="/admin/kategori"
                                >
                                    Kategori
                                </Link>
                            </div>
                            <ol className="mt-4 space-y-4">
                                {popularCategories.map((category, index) => (
                                    <li className="space-y-1.5" key={category.name}>
                                        <div className="flex items-center justify-between gap-4 text-sm">
                                            <span className="flex min-w-0 items-center gap-2.5 font-medium text-slate-800">
                                                <span className="text-xs font-semibold text-slate-400 tabular-nums">
                                                    {String(index + 1).padStart(2, '0')}
                                                </span>
                                                <span className="truncate">{category.name}</span>
                                            </span>
                                            <span className="shrink-0 text-xs font-semibold text-slate-600 tabular-nums">
                                                {category.reads} kali
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-sky-700 transition-all"
                                                style={{ width: `${Math.max(8, Math.round((category.reads / maxCategoryReads) * 100))}%` }}
                                            />
                                        </div>
                                    </li>
                                ))}
                                {popularCategories.length === 0 && (
                                    <li className="py-10 text-center text-sm text-slate-500">Belum ada aktivitas kategori.</li>
                                )}
                            </ol>
                        </section>

                        <section className="glass-card p-6">
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900">Anggota teraktif</h2>
                                    <p className="mt-0.5 text-sm text-slate-500">Pembaca dengan intensitas tertinggi</p>
                                </div>
                                <Link
                                    className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                    href="/admin/pengguna"
                                >
                                    Anggota
                                </Link>
                            </div>
                            <ol className="mt-4 space-y-4">
                                {activeMembers.map((member) => (
                                    <li className="space-y-1.5" key={member.username}>
                                        <div className="flex items-center justify-between gap-4 text-sm">
                                            <span className="flex min-w-0 items-center gap-2.5">
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-50 text-xs font-semibold text-sky-800 ring-1 ring-inset ring-sky-200/70">
                                                    {member.username.slice(0, 1).toUpperCase()}
                                                </span>
                                                <span className="truncate font-medium text-slate-800">{member.username}</span>
                                            </span>
                                            <span className="shrink-0 text-xs font-semibold text-slate-600 tabular-nums">
                                                {member.reads} kali
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-sky-600 transition-all"
                                                style={{ width: `${Math.max(8, Math.round((member.reads / maxMemberReads) * 100))}%` }}
                                            />
                                        </div>
                                    </li>
                                ))}
                                {activeMembers.length === 0 && (
                                    <li className="py-10 text-center text-sm text-slate-500">Belum ada aktivitas anggota.</li>
                                )}
                            </ol>
                        </section>

                        <section className="glass-card p-6">
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900">Stok menipis</h2>
                                    <p className="mt-0.5 text-sm text-slate-500">Buku fisik dengan stok tersedia maksimal 2 eksemplar</p>
                                </div>
                                {lowStock.length > 0 && (
                                    <span className="rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent-foreground ring-1 ring-inset ring-accent/25 tabular-nums">
                                        {lowStock.length} judul
                                    </span>
                                )}
                            </div>
                            <ul className="mt-2 divide-y divide-slate-100">
                                {lowStock.map((book) => (
                                    <li key={book.id}>
                                        <Link
                                            className="flex items-center justify-between gap-4 rounded-xl px-2 py-3 text-sm transition hover:bg-slate-50"
                                            href={`/admin/buku/${book.id}/ubah`}
                                        >
                                            <span className="truncate font-medium text-slate-800">{book.title}</span>
                                            <span
                                                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset tabular-nums ${
                                                    book.stock_available === 0
                                                        ? 'bg-status-overdue/10 text-status-overdue ring-status-overdue/20'
                                                        : 'bg-accent/15 text-accent-foreground ring-accent/25'
                                                }`}
                                            >
                                                {book.stock_available === 0 ? 'Stok habis' : `Sisa ${book.stock_available}`}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                                {lowStock.length === 0 && (
                                    <li className="py-10 text-center text-sm text-slate-500">Seluruh stok buku fisik dalam kondisi aman.</li>
                                )}
                            </ul>
                        </section>
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
