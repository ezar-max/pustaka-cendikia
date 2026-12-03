import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import Pagination, { type PaginationLink } from '../../Components/Pagination';
import UserLayout from '../../Layouts/UserLayout';

type LoanRow = {
    id: number;
    code: string;
    book: { title: string; author: string; type: 'fisik' | 'ebook' };
    status: string;
    requestedAt: string | null;
    pickupDeadline: string | null;
    borrowedAt: string | null;
    dueAt: string | null;
    returnedAt: string | null;
    extendedCount: number;
    fineAmount: number;
    finePaidAt: string | null;
    adminNote: string | null;
};

type LoansPageProps = {
    loans: { data: LoanRow[]; links: PaginationLink[] };
    history: boolean;
    maxExtensions: number;
    filters: { q: string; status: string };
};

const statuses: Record<string, string> = {
    menunggu: 'Menunggu persetujuan',
    disetujui: 'Disetujui',
    ditolak: 'Ditolak',
    dibatalkan: 'Dibatalkan',
    dipinjam: 'Sedang dipinjam',
    dikembalikan: 'Dikembalikan',
};

const formatDate = (date: string | null): string =>
    date
        ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))
        : '—';

const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function LoansIndex({ loans, history, maxExtensions, filters }: LoansPageProps): ReactElement {
    const [search, setSearch] = useState(filters.q);

    const submitSearch = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        router.get(history ? '/peminjaman/riwayat' : '/peminjaman', { q: search, status: filters.status }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title={history ? 'Riwayat peminjaman' : 'Peminjaman saya'} />
            <UserLayout>
                <main className="mx-auto max-w-5xl">
                    <header className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-sky-800">Layanan perpustakaan</p>
                            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
                                {history ? 'Riwayat peminjaman' : 'Peminjaman saya'}
                            </h1>
                        </div>
                        <div className="flex gap-2">
                            <Link
                                className={`inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold ${
                                    !history ? 'bg-sky-800 text-white' : 'border border-sky-200 bg-white/70 text-sky-900'
                                }`}
                                href="/peminjaman"
                            >
                                Aktif
                            </Link>
                            <Link
                                className={`inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold ${
                                    history ? 'bg-sky-800 text-white' : 'border border-sky-200 bg-white/70 text-sky-900'
                                }`}
                                href="/peminjaman/riwayat"
                            >
                                Riwayat
                            </Link>
                        </div>
                    </header>

                    <form className="glass-card mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={submitSearch}>
                        <label className="sr-only" htmlFor="loan-search">Cari kode atau judul buku</label>
                        <input
                            className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4"
                            id="loan-search"
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari kode atau judul buku"
                            value={search}
                        />
                        <select
                            aria-label="Filter status"
                            className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4"
                            onChange={(event) => router.get(history ? '/peminjaman/riwayat' : '/peminjaman', {
                                q: search,
                                status: event.target.value,
                            }, { preserveState: true, replace: true })}
                            value={filters.status}
                        >
                            <option value="">Semua status</option>
                            {Object.entries(statuses)
                                .filter(([status]) => history
                                    ? ['ditolak', 'dibatalkan', 'dikembalikan'].includes(status)
                                    : ['menunggu', 'disetujui', 'dipinjam'].includes(status))
                                .map(([status, label]) => <option key={status} value={status}>{label}</option>)}
                        </select>
                        <button className="min-h-12 rounded-xl bg-sky-800 px-6 font-semibold text-white hover:bg-sky-900" type="submit">
                            Cari
                        </button>
                    </form>

                    <section className="mt-5 grid gap-4">
                        {loans.data.map((loan) => (
                            <article className="glass-card" key={loan.id}>
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">{loan.code}</p>
                                        <h2 className="mt-1 text-lg font-bold text-slate-950">{loan.book.title}</h2>
                                        <p className="text-sm text-slate-600">{loan.book.author}</p>
                                    </div>
                                    <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-900">
                                        {statuses[loan.status] ?? loan.status}
                                    </span>
                                </div>
                                <dl className="mt-4 grid gap-3 border-t border-sky-100 pt-4 text-sm sm:grid-cols-2">
                                    <div><dt className="text-slate-500">Diajukan</dt><dd className="mt-1 font-medium text-slate-800">{formatDate(loan.requestedAt)}</dd></div>
                                    {loan.pickupDeadline && <div><dt className="text-slate-500">Batas pengambilan</dt><dd className="mt-1 font-medium text-slate-800">{formatDate(loan.pickupDeadline)}</dd></div>}
                                    {loan.dueAt && <div><dt className="text-slate-500">Jatuh tempo</dt><dd className="mt-1 font-medium text-slate-800">{formatDate(loan.dueAt)}</dd></div>}
                                    {loan.returnedAt && <div><dt className="text-slate-500">Dikembalikan</dt><dd className="mt-1 font-medium text-slate-800">{formatDate(loan.returnedAt)}</dd></div>}
                                    {loan.fineAmount > 0 && (
                                        <div>
                                            <dt className="text-slate-500">Denda</dt>
                                            <dd className="mt-1 font-medium text-slate-800">
                                                {formatCurrency(loan.fineAmount)}{loan.finePaidAt ? ' · Lunas' : ' · Belum lunas'}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                                {loan.adminNote && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{loan.adminNote}</p>}
                                {!history && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {(loan.status === 'menunggu' || loan.status === 'disetujui') && (
                                            <button
                                                className="min-h-10 rounded-xl border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
                                                onClick={() => router.post(`/peminjaman/${loan.id}/batal`)}
                                                type="button"
                                            >
                                                Batalkan pengajuan
                                            </button>
                                        )}
                                        {loan.status === 'dipinjam' && loan.extendedCount < maxExtensions && (
                                            <button
                                                className="min-h-10 rounded-xl border border-sky-200 px-4 text-sm font-semibold text-sky-900 hover:bg-sky-50"
                                                onClick={() => router.post(`/peminjaman/${loan.id}/perpanjang`)}
                                                type="button"
                                            >
                                                Perpanjang peminjaman
                                            </button>
                                        )}
                                    </div>
                                )}
                            </article>
                        ))}
                        {loans.data.length === 0 && (
                            <div className="glass-card py-12 text-center">
                                <h2 className="font-semibold text-slate-900">Belum ada data peminjaman</h2>
                                <p className="mt-2 text-sm text-slate-600">Pilih buku fisik dari koleksi untuk mengajukan peminjaman.</p>
                                <Link className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-5 font-semibold text-white" href="/dashboard">
                                    Jelajahi koleksi
                                </Link>
                            </div>
                        )}
                    </section>
                    <div className="mt-6"><Pagination links={loans.links} /></div>
                </main>
            </UserLayout>
        </>
    );
}
