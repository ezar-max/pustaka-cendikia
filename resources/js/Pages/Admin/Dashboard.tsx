import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AdminLayout from '../../Layouts/AdminLayout';

type LoanStatus = 'menunggu' | 'disetujui' | 'ditolak' | 'dibatalkan' | 'dipinjam' | 'dikembalikan';

type DashboardLoan = {
    id: number;
    member: string;
    nis: string | null;
    title: string;
    loanedAt: string | null;
    dueAt: string | null;
    status: LoanStatus;
    isOverdue: boolean;
};

type DashboardProps = {
    stats: {
        physicalTitles: number;
        ebookTitles: number;
        totalBooks: number;
        members: number;
        borrowed: number;
        overdue: number;
        waiting: number;
        monthlyLoans: number;
        unreadMessages: number;
    };
    trend: { date: string; ebook: number; fisik: number; total: number }[];
    popularBooks: { title: string; category: string; type: string; reads: number }[];
    recentLoans: DashboardLoan[];
    recentMessages: { id: number; sender: string; body: string; createdAt: string | null }[];
    lowStock: { id: number; title: string; stock_available: number }[];
};

const numberFormatter = new Intl.NumberFormat('id-ID');
const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

const loanStatusLabels: Record<LoanStatus, string> = {
    menunggu: 'Menunggu',
    disetujui: 'Disetujui',
    ditolak: 'Ditolak',
    dibatalkan: 'Dibatalkan',
    dipinjam: 'Dipinjam',
    dikembalikan: 'Dikembalikan',
};

function formatDate(value: string | null): string {
    if (!value) {
        return '—';
    }

    return dateFormatter.format(new Date(`${value}T00:00:00`));
}

function formatMessageTime(value: string | null): string {
    if (!value) {
        return 'Baru saja';
    }

    const date = new Date(value);
    const elapsedMinutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60_000));

    if (elapsedMinutes < 1) {
        return 'Baru saja';
    }

    if (elapsedMinutes < 60) {
        return `${elapsedMinutes} menit lalu`;
    }

    const elapsedHours = Math.floor(elapsedMinutes / 60);

    if (elapsedHours < 24) {
        return `${elapsedHours} jam lalu`;
    }

    return dateFormatter.format(date);
}

function loanStatusClass(loan: DashboardLoan): string {
    if (loan.isOverdue) {
        return 'bg-rose-50 text-rose-700';
    }

    if (loan.status === 'menunggu') {
        return 'bg-amber-50 text-amber-800';
    }

    if (loan.status === 'dipinjam' || loan.status === 'disetujui') {
        return 'bg-sky-100 text-sky-800';
    }

    if (loan.status === 'dikembalikan') {
        return 'bg-emerald-50 text-emerald-700';
    }

    return 'bg-slate-100 text-slate-600';
}

export default function AdminDashboard({
    stats,
    trend,
    popularBooks,
    recentLoans,
    recentMessages,
    lowStock,
}: DashboardProps): ReactElement {
    const today = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date());
    const hasReadingActivity = trend.some((day) => day.total > 0);
    const popularBooksWithReads = popularBooks.filter((book) => book.reads > 0).slice(0, 4);

    const summaryCards = [
        {
            label: 'Total buku',
            value: stats.totalBooks,
            detail: `${numberFormatter.format(stats.physicalTitles)} fisik · ${numberFormatter.format(stats.ebookTitles)} ebook`,
            href: '/admin/buku',
        },
        {
            label: 'Sedang dipinjam',
            value: stats.borrowed,
            detail: `${numberFormatter.format(stats.overdue)} terlambat`,
            href: '/admin/peminjaman?status=dipinjam',
            warning: stats.overdue > 0,
        },
        {
            label: 'Pengguna aktif',
            value: stats.members,
            detail: 'Akun anggota terdaftar',
            href: '/admin/pengguna?role=pengguna&status=aktif',
        },
        {
            label: 'Peminjaman bulan ini',
            value: stats.monthlyLoans,
            detail: 'Pengajuan sejak awal bulan',
            href: '/admin/peminjaman',
        },
    ];

    const attentionItems = [
        {
            label: 'Menunggu persetujuan',
            value: stats.waiting,
            href: '/admin/peminjaman?status=menunggu',
            className: 'text-amber-800',
        },
        {
            label: 'Peminjaman terlambat',
            value: stats.overdue,
            href: '/admin/peminjaman?status=dipinjam',
            className: 'text-rose-700',
        },
        {
            label: 'Pesan belum dibaca',
            value: stats.unreadMessages,
            href: '/admin/chat',
            className: 'text-sky-800',
        },
    ];

    return (
        <>
            <Head title="Dashboard admin" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl space-y-5">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-medium text-slate-500">{today} · Ringkasan aktivitas perpustakaan</p>
                            <h1 className="mt-1 text-2xl font-bold tracking-tight text-sky-950 sm:text-3xl">Dashboard</h1>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:flex">
                            <Link
                                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-sky-200 bg-white px-4 text-xs font-semibold text-sky-800 shadow-sm transition hover:bg-sky-50 sm:text-sm"
                                href="/admin/pengguna/tambah"
                            >
                                Tambah Pengguna
                            </Link>
                            <Link
                                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-700 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-800 sm:text-sm"
                                href="/admin/buku/tambah"
                            >
                                Tambah Buku
                            </Link>
                        </div>
                    </header>

                    <section aria-label="Ringkasan perpustakaan" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {summaryCards.map((card) => (
                            <Link
                                className="group min-w-0 rounded-2xl border border-white bg-white/90 p-4 shadow-[0_8px_24px_-16px_rgba(12,74,110,0.28)] transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md sm:p-5"
                                href={card.href}
                                key={card.label}
                            >
                                <div className="flex items-center gap-2">
                                    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${card.warning ? 'bg-rose-500' : 'bg-sky-600'}`} />
                                    <p className="truncate text-xs font-semibold text-slate-500">{card.label}</p>
                                </div>
                                <p className="mt-3 text-3xl font-bold tracking-tight text-sky-900 tabular-nums sm:text-[2rem]">
                                    {numberFormatter.format(card.value)}
                                </p>
                                <p className={`mt-1 text-xs ${card.warning ? 'font-medium text-rose-700' : 'text-slate-500'}`}>{card.detail}</p>
                            </Link>
                        ))}
                    </section>

                    <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
                        <section className="min-w-0 rounded-2xl border border-white bg-white/90 p-4 shadow-[0_8px_24px_-16px_rgba(12,74,110,0.28)] sm:p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sky-100 pb-4">
                                <div>
                                    <h2 className="text-sm font-bold text-sky-900 sm:text-base">Rekap statistik baca</h2>
                                    <p className="mt-1 text-xs text-slate-500">Buku dibaca per hari, 7 hari terakhir</p>
                                </div>
                                <Link
                                    className="inline-flex min-h-9 items-center rounded-lg border border-sky-200 px-3 text-xs font-semibold text-sky-800 transition hover:bg-sky-50"
                                    href="/admin/statistik"
                                >
                                    Lihat statistik
                                </Link>
                            </div>
                            {hasReadingActivity ? (
                                <div className="mt-4 h-64 sm:h-72">
                                    <ResponsiveContainer height="100%" width="100%">
                                        <BarChart data={trend} margin={{ top: 8, right: 4, bottom: 0, left: -18 }}>
                                            <CartesianGrid stroke="#e6f0f7" vertical={false} />
                                            <XAxis axisLine={false} dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
                                            <YAxis allowDecimals={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} width={34} />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: '#ffffff',
                                                    border: '1px solid #dbeafe',
                                                    borderRadius: 12,
                                                    boxShadow: '0 10px 30px rgb(15 23 42 / 8%)',
                                                    fontSize: 12,
                                                }}
                                                cursor={{ fill: '#f0f9ff' }}
                                            />
                                            <Legend align="left" iconSize={8} iconType="circle" wrapperStyle={{ paddingTop: 12, fontSize: 11 }} />
                                            <Bar dataKey="fisik" fill="#0369a1" name="Fisik" radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="ebook" fill="#7dd3fc" name="Ebook" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="mt-4 flex min-h-60 flex-col items-center justify-center rounded-xl border border-dashed border-sky-200 bg-sky-50/60 px-5 text-center">
                                    <p className="text-sm font-semibold text-slate-700">Belum ada aktivitas membaca minggu ini</p>
                                    <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">Grafik akan terisi setelah anggota membaca ebook atau meminjam buku fisik.</p>
                                </div>
                            )}
                        </section>

                        <section className="min-w-0 rounded-2xl border border-white bg-white/90 p-4 shadow-[0_8px_24px_-16px_rgba(12,74,110,0.28)] sm:p-5">
                            <div className="flex items-start justify-between gap-3 border-b border-sky-100 pb-4">
                                <div>
                                    <h2 className="text-sm font-bold text-sky-900 sm:text-base">Buku terpopuler</h2>
                                    <p className="mt-1 text-xs text-slate-500">Judul dengan jumlah pembacaan terbanyak</p>
                                </div>
                                <Link
                                    className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-sky-200 px-3 text-xs font-semibold text-sky-800 transition hover:bg-sky-50"
                                    href="/admin/statistik"
                                >
                                    Laporan
                                </Link>
                            </div>
                            <ol className="divide-y divide-sky-50">
                                {popularBooksWithReads.length > 0 ? popularBooksWithReads.map((book, index) => (
                                    <li className="flex min-w-0 items-center justify-between gap-3 py-3" key={`${book.title}-${index}`}>
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[11px] font-bold text-sky-800 tabular-nums">
                                                {String(index + 1).padStart(2, '0')}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">{book.title}</p>
                                                <p className="mt-0.5 truncate text-[11px] text-slate-500">{book.category}</p>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            <span className="hidden rounded-full bg-sky-50 px-2 py-1 text-[10px] font-semibold text-sky-800 sm:inline-flex">
                                                {book.type === 'ebook' ? 'Ebook' : 'Fisik'}
                                            </span>
                                            <span className="text-[11px] font-bold text-sky-800 tabular-nums">{numberFormatter.format(book.reads)}×</span>
                                        </div>
                                    </li>
                                )) : (
                                    <li className="py-10 text-center text-sm text-slate-500">Belum ada aktivitas baca tercatat.</li>
                                )}
                            </ol>
                        </section>
                    </div>

                    <section className="overflow-hidden rounded-2xl border border-white bg-white/90 shadow-[0_8px_24px_-16px_rgba(12,74,110,0.28)]">
                        <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                            <div>
                                <h2 className="text-sm font-bold text-sky-900 sm:text-base">Peminjaman terbaru</h2>
                                <p className="mt-1 text-xs text-slate-500">Lima transaksi terakhir</p>
                            </div>
                            <Link
                                className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-sky-200 px-3 text-xs font-semibold text-sky-800 transition hover:bg-sky-50"
                                href="/admin/peminjaman"
                            >
                                Semua peminjaman
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[720px] border-collapse text-left">
                                <thead className="bg-sky-50/80 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">Peminjam</th>
                                        <th className="px-4 py-3">NIS</th>
                                        <th className="px-4 py-3">Buku</th>
                                        <th className="px-4 py-3">Tanggal pinjam</th>
                                        <th className="px-4 py-3">Jatuh tempo</th>
                                        <th className="px-5 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-sky-50 text-xs text-slate-600">
                                    {recentLoans.length > 0 ? recentLoans.map((loan) => (
                                        <tr className="transition-colors hover:bg-sky-50/50" key={loan.id}>
                                            <td className="whitespace-nowrap px-5 py-3 font-semibold text-sky-900">{loan.member}</td>
                                            <td className="whitespace-nowrap px-4 py-3 tabular-nums">{loan.nis ?? '—'}</td>
                                            <td className="max-w-56 truncate px-4 py-3 font-medium text-slate-700">{loan.title}</td>
                                            <td className="whitespace-nowrap px-4 py-3">{formatDate(loan.loanedAt)}</td>
                                            <td className="whitespace-nowrap px-4 py-3">{formatDate(loan.dueAt)}</td>
                                            <td className="whitespace-nowrap px-5 py-3">
                                                <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${loanStatusClass(loan)}`}>
                                                    {loan.isOverdue ? 'Terlambat' : loanStatusLabels[loan.status]}
                                                </span>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td className="px-5 py-10 text-center text-sm text-slate-500" colSpan={6}>Belum ada transaksi peminjaman.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <section className="min-w-0 rounded-2xl border border-white bg-white/90 p-4 shadow-[0_8px_24px_-16px_rgba(12,74,110,0.28)] sm:p-5">
                            <div className="flex items-start justify-between gap-3 border-b border-sky-100 pb-4">
                                <div>
                                    <h2 className="text-sm font-bold text-sky-900 sm:text-base">Pesan masuk</h2>
                                    <p className="mt-1 text-xs text-slate-500">Percakapan terbaru dari anggota</p>
                                </div>
                                <Link
                                    className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-sky-200 px-3 text-xs font-semibold text-sky-800 transition hover:bg-sky-50"
                                    href="/admin/chat"
                                >
                                    Buka chat
                                </Link>
                            </div>
                            <ul className="space-y-2 pt-3">
                                {recentMessages.length > 0 ? recentMessages.map((message) => (
                                    <li className="rounded-xl bg-sky-50/70 px-3 py-3" key={message.id}>
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="truncate text-xs font-semibold text-sky-900">{message.sender}</p>
                                            <time className="shrink-0 text-[10px] text-slate-500">{formatMessageTime(message.createdAt)}</time>
                                        </div>
                                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">{message.body}</p>
                                    </li>
                                )) : (
                                    <li className="py-8 text-center text-sm text-slate-500">Belum ada pesan dari anggota.</li>
                                )}
                            </ul>
                        </section>

                        <section className="min-w-0 rounded-2xl border border-white bg-white/90 p-4 shadow-[0_8px_24px_-16px_rgba(12,74,110,0.28)] sm:p-5">
                            <div className="flex items-start justify-between gap-3 border-b border-sky-100 pb-4">
                                <div>
                                    <h2 className="text-sm font-bold text-sky-900 sm:text-base">Perlu perhatian</h2>
                                    <p className="mt-1 text-xs text-slate-500">Ringkasan yang perlu ditindaklanjuti</p>
                                </div>
                            </div>
                            <ul className="mt-2 divide-y divide-sky-50">
                                {attentionItems.map((item) => (
                                    <li key={item.label}>
                                        <Link className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 text-xs transition hover:bg-sky-50" href={item.href}>
                                            <span className="font-medium text-slate-600">{item.label}</span>
                                            <span className={`font-bold tabular-nums ${item.className}`}>{numberFormatter.format(item.value)}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-3 border-t border-sky-100 pt-3">
                                <div className="mb-1.5 flex items-center justify-between gap-3">
                                    <h3 className="text-xs font-semibold text-slate-700">Stok menipis</h3>
                                    <Link className="text-[11px] font-semibold text-sky-800 hover:underline" href="/admin/buku">Kelola buku</Link>
                                </div>
                                {lowStock.length > 0 ? (
                                    <ul className="divide-y divide-sky-50">
                                        {lowStock.slice(0, 3).map((book) => (
                                            <li className="flex items-center justify-between gap-3 py-2 text-xs" key={book.id}>
                                                <span className="truncate font-medium text-slate-600">{book.title}</span>
                                                <span className={`shrink-0 font-semibold ${book.stock_available === 0 ? 'text-rose-700' : 'text-amber-800'}`}>
                                                    {book.stock_available === 0 ? 'Habis' : `Sisa ${book.stock_available}`}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="py-3 text-xs text-slate-500">Seluruh stok buku fisik dalam kondisi aman.</p>
                                )}
                            </div>
                        </section>
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
