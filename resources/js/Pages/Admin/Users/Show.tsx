import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import StatusBadge from '../../../Components/StatusBadge';
import AdminLayout from '../../../Layouts/AdminLayout';

type LoanHistoryRow = {
    id: number;
    code: string;
    book: string;
    status: string;
    requestedAt: string | null;
    dueAt: string | null;
    returnedAt: string | null;
    fineAmount: number;
};

type UserHistoryProps = {
    user: { id: number; username: string; nis: string | null; email: string; role: string; isActive: boolean };
    loans: {
        data: LoanHistoryRow[];
        links: PaginationLink[];
    };
};

const formatDate = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(date)) : '—';

export default function AdminUserShow({ user, loans }: UserHistoryProps): ReactElement {
    const columns: DataTableColumn<LoanHistoryRow>[] = [
        {
            key: 'code',
            label: 'Kode',
            render: (loan) => <span className="font-mono text-xs font-semibold text-sky-800">{loan.code}</span>,
        },
        {
            key: 'book',
            label: 'Judul buku',
            render: (loan) => <span className="font-semibold text-slate-900">{loan.book}</span>,
        },
        {
            key: 'status',
            label: 'Status',
            render: (loan) => <StatusBadge status={loan.status} />,
        },
        {
            key: 'requestedAt',
            label: 'Diajukan',
            render: (loan) => <span className="text-slate-600 tabular-nums">{formatDate(loan.requestedAt)}</span>,
        },
        {
            key: 'dueAt',
            label: 'Jatuh tempo',
            render: (loan) => <span className="text-slate-600 tabular-nums">{formatDate(loan.dueAt)}</span>,
        },
        {
            key: 'returnedAt',
            label: 'Dikembalikan',
            render: (loan) => <span className="text-slate-600 tabular-nums">{formatDate(loan.returnedAt)}</span>,
        },
        {
            key: 'fineAmount',
            label: 'Denda',
            align: 'right',
            render: (loan) =>
                loan.fineAmount > 0 ? (
                    <span className="font-semibold text-rose-700 tabular-nums">
                        Rp{loan.fineAmount.toLocaleString('id-ID')}
                    </span>
                ) : (
                    <span className="text-slate-400">—</span>
                ),
        },
    ];

    return (
        <>
            <Head title={`Riwayat ${user.username}`} />
            <AdminLayout>
                <main className="mx-auto max-w-6xl">
                    <AdminPageHeader
                        actions={
                            <Link
                                className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900"
                                href={`/admin/pengguna/${user.id}/ubah`}
                            >
                                Ubah akun
                            </Link>
                        }
                        backHref="/admin/pengguna"
                        backLabel="Kembali ke daftar pengguna"
                        eyebrow="Profil & riwayat anggota"
                        title={user.username}
                    />

                    <section className="glass-card mt-6 flex flex-wrap items-center justify-between gap-5 p-6">
                        <div className="flex items-center gap-4">
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-lg font-semibold text-sky-800 ring-1 ring-inset ring-sky-200/80">
                                {user.username.slice(0, 1).toUpperCase()}
                            </span>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <StatusBadge status={user.isActive ? 'aktif' : 'nonaktif'} />
                                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-200">
                                        {user.role === 'admin' ? 'Admin' : 'Pengguna'}
                                    </span>
                                </div>
                                <p className="mt-2 text-sm text-slate-600">
                                    {user.email} · {user.nis ? `NIS ${user.nis}` : 'Tanpa NIS'}
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="mt-6 space-y-3">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Riwayat peminjaman</h2>
                            <p className="text-sm text-slate-500">Daftar lengkap pengajuan dan sirkulasi buku milik anggota ini.</p>
                        </div>
                        <DataTable
                            columns={columns}
                            emptyMessage="Anggota ini belum pernah mengajukan peminjaman buku fisik."
                            emptyTitle="Belum ada riwayat peminjaman"
                            rows={loans.data}
                        />
                        <div className="pt-2">
                            <Pagination links={loans.links} />
                        </div>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
