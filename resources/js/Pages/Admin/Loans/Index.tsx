import { Head, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type AdminLoanRow = {
    id: number;
    code: string;
    user: { username: string; nis: string | null };
    book: { title: string; author: string };
    status: string;
    requestedAt: string | null;
    pickupDeadline: string | null;
    dueAt: string | null;
    returnedAt: string | null;
    fineAmount: number;
    finePaidAt: string | null;
    adminNote: string | null;
};

type AdminLoansProps = {
    loans: { data: AdminLoanRow[]; links: PaginationLink[] };
    filters: { q: string; status: string };
};

const statuses: Record<string, string> = {
    menunggu: 'Menunggu',
    disetujui: 'Disetujui',
    ditolak: 'Ditolak',
    dibatalkan: 'Dibatalkan',
    dipinjam: 'Dipinjam',
    dikembalikan: 'Dikembalikan',
};

const formatDate = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date)) : '—';

const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function AdminLoansIndex({ loans, filters }: AdminLoansProps): ReactElement {
    const [search, setSearch] = useState(filters.q);
    const submitSearch = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        router.get('/admin/peminjaman', { q: search, status: filters.status }, { preserveState: true, preserveScroll: true, replace: true });
    };

    return (
        <>
            <Head title="Kelola peminjaman" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <header>
                        <p className="text-sm font-semibold text-sky-800">Sirkulasi perpustakaan</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Kelola peminjaman</h1>
                    </header>
                    <form className="glass-card mt-6 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={submitSearch}>
                        <label className="sr-only" htmlFor="admin-loan-search">Cari kode, pengguna, atau buku</label>
                        <input
                            className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4"
                            id="admin-loan-search"
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari kode, nama pengguna, NIS, atau judul buku"
                            value={search}
                        />
                        <select
                            aria-label="Filter status peminjaman"
                            className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4"
                            onChange={(event) => router.get('/admin/peminjaman', { q: search, status: event.target.value }, { preserveState: true, replace: true })}
                            value={filters.status}
                        >
                            <option value="">Semua status</option>
                            {Object.entries(statuses).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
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
                                        <p className="text-sm text-slate-600">{loan.book.author} · {loan.user.username}{loan.user.nis ? ` (${loan.user.nis})` : ''}</p>
                                    </div>
                                    <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-900">
                                        {statuses[loan.status] ?? loan.status}
                                    </span>
                                </div>
                                <div className="mt-4 grid gap-3 border-t border-sky-100 pt-4 text-sm sm:grid-cols-3">
                                    <p><span className="text-slate-500">Diajukan:</span> <span className="font-medium text-slate-800">{formatDate(loan.requestedAt)}</span></p>
                                    {loan.pickupDeadline && <p><span className="text-slate-500">Batas ambil:</span> <span className="font-medium text-slate-800">{formatDate(loan.pickupDeadline)}</span></p>}
                                    {loan.dueAt && <p><span className="text-slate-500">Jatuh tempo:</span> <span className="font-medium text-slate-800">{formatDate(loan.dueAt)}</span></p>}
                                    {loan.returnedAt && <p><span className="text-slate-500">Dikembalikan:</span> <span className="font-medium text-slate-800">{formatDate(loan.returnedAt)}</span></p>}
                                    {loan.fineAmount > 0 && (
                                        <p>
                                            <span className="text-slate-500">Denda:</span>{' '}
                                            <span className="font-medium text-slate-800">{formatCurrency(loan.fineAmount)}{loan.finePaidAt ? ' · Lunas' : ' · Belum lunas'}</span>
                                        </p>
                                    )}
                                </div>
                                {loan.adminNote && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{loan.adminNote}</p>}
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {loan.status === 'menunggu' && (
                                        <>
                                            <button className="min-h-10 rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white hover:bg-sky-900" onClick={() => router.post(`/admin/peminjaman/${loan.id}/setujui`)} type="button">
                                                Setujui
                                            </button>
                                            <button className="min-h-10 rounded-xl border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50" onClick={() => router.post(`/admin/peminjaman/${loan.id}/tolak`, { admin_note: 'Pengajuan tidak disetujui oleh petugas.' })} type="button">
                                                Tolak
                                            </button>
                                        </>
                                    )}
                                    {loan.status === 'disetujui' && (
                                        <button className="min-h-10 rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white hover:bg-sky-900" onClick={() => router.post(`/admin/peminjaman/${loan.id}/diambil`)} type="button">
                                            Catat buku diambil
                                        </button>
                                    )}
                                    {loan.status === 'dipinjam' && (
                                        <button className="min-h-10 rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white hover:bg-sky-900" onClick={() => router.post(`/admin/peminjaman/${loan.id}/kembalikan`)} type="button">
                                            Catat pengembalian
                                        </button>
                                    )}
                                    {loan.status === 'dikembalikan' && loan.fineAmount > 0 && !loan.finePaidAt && (
                                        <button className="min-h-10 rounded-xl border border-sky-200 px-4 text-sm font-semibold text-sky-900 hover:bg-sky-50" onClick={() => router.post(`/admin/peminjaman/${loan.id}/denda-lunas`)} type="button">
                                            Tandai denda lunas
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                        {loans.data.length === 0 && <div className="glass-card py-12 text-center text-slate-600">Belum ada peminjaman yang cocok.</div>}
                    </section>
                    <div className="mt-6"><Pagination links={loans.links} /></div>
                </main>
            </AdminLayout>
        </>
    );
}
