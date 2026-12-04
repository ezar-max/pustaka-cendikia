import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import Modal from '../../../Components/Modal';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import StatusBadge from '../../../Components/StatusBadge';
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
    dipinjam: 'Dipinjam',
    dikembalikan: 'Dikembalikan',
    ditolak: 'Ditolak',
    dibatalkan: 'Dibatalkan',
};

const formatDate = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date)) : '—';

const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

const isOverdue = (loan: AdminLoanRow): boolean =>
    loan.status === 'dipinjam' && Boolean(loan.dueAt) && new Date(loan.dueAt as string).getTime() < Date.now();

export default function AdminLoansIndex({ loans, filters }: AdminLoansProps): ReactElement {
    const [search, setSearch] = useState(filters.q);
    const [rejectingLoan, setRejectingLoan] = useState<AdminLoanRow | null>(null);
    const [rejectNote, setRejectNote] = useState('Pengajuan tidak disetujui oleh petugas.');
    const hasActiveFilter = Boolean(filters.q || filters.status);

    const applyFilters = (nextSearch: string, nextStatus: string): void => {
        router.get(
            '/admin/peminjaman',
            { q: nextSearch, status: nextStatus },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const submitSearch = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        applyFilters(search, filters.status);
    };

    const openRejectModal = (loan: AdminLoanRow): void => {
        setRejectNote('Pengajuan tidak disetujui oleh petugas.');
        setRejectingLoan(loan);
    };

    const confirmReject = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        if (!rejectingLoan) {
            return;
        }

        router.post(
            `/admin/peminjaman/${rejectingLoan.id}/tolak`,
            { admin_note: rejectNote.trim() || 'Pengajuan tidak disetujui oleh petugas.' },
            {
                preserveScroll: true,
                onFinish: () => setRejectingLoan(null),
            },
        );
    };

    return (
        <>
            <Head title="Kelola peminjaman" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        description="Tinjau pengajuan baru, catat pengambilan serta pengembalian buku fisik, dan kelola denda."
                        eyebrow="Sirkulasi perpustakaan"
                        title="Kelola peminjaman"
                    />

                    <div className="mt-6 space-y-3">
                        <div aria-label="Filter status peminjaman" className="flex flex-wrap gap-2" role="group">
                            <button
                                aria-pressed={filters.status === ''}
                                className={`min-h-10 rounded-full px-4 text-xs font-semibold transition ${
                                    filters.status === ''
                                        ? 'bg-sky-800 text-white shadow-xs'
                                        : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                                }`}
                                onClick={() => applyFilters(search, '')}
                                type="button"
                            >
                                Semua status
                            </button>
                            {Object.entries(statuses).map(([status, label]) => (
                                <button
                                    aria-pressed={filters.status === status}
                                    className={`min-h-10 rounded-full px-4 text-xs font-semibold transition ${
                                        filters.status === status
                                            ? 'bg-sky-800 text-white shadow-xs'
                                            : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                                    }`}
                                    key={status}
                                    onClick={() => applyFilters(search, status)}
                                    type="button"
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <form className="glass-card grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]" onSubmit={submitSearch}>
                            <label className="sr-only" htmlFor="admin-loan-search">
                                Cari kode, pengguna, atau buku
                            </label>
                            <input
                                className="control-surface min-h-11"
                                id="admin-loan-search"
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari kode peminjaman, nama anggota, NIS, atau judul buku..."
                                value={search}
                            />
                            <div className="flex items-center gap-2">
                                <button
                                    className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900 md:flex-none"
                                    type="submit"
                                >
                                    Cari
                                </button>
                                {hasActiveFilter && (
                                    <Link
                                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                        href="/admin/peminjaman"
                                    >
                                        Reset
                                    </Link>
                                )}
                            </div>
                        </form>
                    </div>

                    <section className="mt-5 grid gap-4">
                        {loans.data.map((loan) => {
                            const overdue = isOverdue(loan);

                            return (
                                <article className="glass-card p-5 sm:p-6" key={loan.id}>
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                                                    {loan.code}
                                                </span>
                                                <StatusBadge label={statuses[loan.status] ?? loan.status} status={loan.status} />
                                                {overdue && <StatusBadge label="Terlambat" status="terlambat" />}
                                            </div>
                                            <h2 className="mt-2.5 text-lg font-semibold text-slate-900">{loan.book.title}</h2>
                                            <p className="mt-0.5 text-sm text-slate-500">
                                                {loan.book.author} · Peminjam:{' '}
                                                <span className="font-medium text-slate-700">{loan.user.username}</span>
                                                {loan.user.nis ? ` (NIS ${loan.user.nis})` : ''}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {loan.status === 'menunggu' && (
                                                <>
                                                    <button
                                                        className="inline-flex min-h-10 items-center rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900"
                                                        onClick={() => router.post(`/admin/peminjaman/${loan.id}/setujui`)}
                                                        type="button"
                                                    >
                                                        Setujui
                                                    </button>
                                                    <button
                                                        className="inline-flex min-h-10 items-center rounded-xl border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                                                        onClick={() => openRejectModal(loan)}
                                                        type="button"
                                                    >
                                                        Tolak
                                                    </button>
                                                </>
                                            )}
                                            {loan.status === 'disetujui' && (
                                                <button
                                                    className="inline-flex min-h-10 items-center rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900"
                                                    onClick={() => router.post(`/admin/peminjaman/${loan.id}/diambil`)}
                                                    type="button"
                                                >
                                                    Catat buku diambil
                                                </button>
                                            )}
                                            {loan.status === 'dipinjam' && (
                                                <button
                                                    className="inline-flex min-h-10 items-center rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900"
                                                    onClick={() => router.post(`/admin/peminjaman/${loan.id}/kembalikan`)}
                                                    type="button"
                                                >
                                                    Catat pengembalian
                                                </button>
                                            )}
                                            {loan.status === 'dikembalikan' && loan.fineAmount > 0 && !loan.finePaidAt && (
                                                <button
                                                    className="inline-flex min-h-10 items-center rounded-xl border border-sky-200 bg-sky-50 px-4 text-sm font-semibold text-sky-800 transition hover:bg-sky-100"
                                                    onClick={() => router.post(`/admin/peminjaman/${loan.id}/denda-lunas`)}
                                                    type="button"
                                                >
                                                    Tandai denda lunas
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <dl className="mt-4 grid gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                                        <div>
                                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Diajukan</dt>
                                            <dd className="mt-0.5 font-medium text-slate-800 tabular-nums">{formatDate(loan.requestedAt)}</dd>
                                        </div>
                                        {loan.pickupDeadline && (
                                            <div>
                                                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Batas ambil</dt>
                                                <dd className="mt-0.5 font-medium text-slate-800 tabular-nums">{formatDate(loan.pickupDeadline)}</dd>
                                            </div>
                                        )}
                                        {loan.dueAt && (
                                            <div>
                                                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Jatuh tempo</dt>
                                                <dd className={`mt-0.5 font-medium tabular-nums ${overdue ? 'text-rose-700' : 'text-slate-800'}`}>
                                                    {formatDate(loan.dueAt)}
                                                </dd>
                                            </div>
                                        )}
                                        {loan.returnedAt && (
                                            <div>
                                                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Dikembalikan</dt>
                                                <dd className="mt-0.5 font-medium text-slate-800 tabular-nums">{formatDate(loan.returnedAt)}</dd>
                                            </div>
                                        )}
                                        {loan.fineAmount > 0 && (
                                            <div>
                                                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Denda</dt>
                                                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                                                    {formatCurrency(loan.fineAmount)}{' '}
                                                    <span className={loan.finePaidAt ? 'text-sky-700' : 'text-rose-700'}>
                                                        ({loan.finePaidAt ? 'Lunas' : 'Belum lunas'})
                                                    </span>
                                                </dd>
                                            </div>
                                        )}
                                    </dl>

                                    {loan.adminNote && (
                                        <p className="mt-3 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm text-slate-600">
                                            <span className="font-semibold text-slate-800">Catatan petugas:</span> {loan.adminNote}
                                        </p>
                                    )}
                                </article>
                            );
                        })}

                        {loans.data.length === 0 && (
                            <div className="glass-card py-14 text-center">
                                <p className="text-sm font-semibold text-slate-800">Belum ada peminjaman yang cocok</p>
                                <p className="mt-1 text-sm text-slate-500">Coba pilih tab status lain atau ubah kata kunci pencarian.</p>
                            </div>
                        )}
                    </section>
                    <div className="mt-6">
                        <Pagination links={loans.links} />
                    </div>
                </main>
            </AdminLayout>

            <Modal
                description="Berikan alasan singkat agar anggota mengetahui penyebab penolakan pengajuan."
                onClose={() => setRejectingLoan(null)}
                open={Boolean(rejectingLoan)}
                title="Tolak pengajuan peminjaman"
            >
                <form className="space-y-4" onSubmit={confirmReject}>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                        <p className="font-semibold text-slate-900">{rejectingLoan?.book.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                            {rejectingLoan?.code} · {rejectingLoan?.user.username}
                        </p>
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-slate-700" htmlFor="reject-admin-note">
                            Catatan petugas
                        </label>
                        <textarea
                            className="control-surface min-h-24 py-2.5"
                            id="reject-admin-note"
                            maxLength={500}
                            onChange={(event) => setRejectNote(event.target.value)}
                            required
                            value={rejectNote}
                        />
                    </div>
                    <div className="flex flex-wrap justify-end gap-2.5">
                        <button
                            className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            onClick={() => setRejectingLoan(null)}
                            type="button"
                        >
                            Batal
                        </button>
                        <button
                            className="inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-5 text-sm font-semibold text-white transition hover:bg-rose-800"
                            type="submit"
                        >
                            Tolak pengajuan
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
}
