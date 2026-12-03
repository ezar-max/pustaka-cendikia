import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type UserHistoryProps = {
    user: { id: number; username: string; nis: string | null; email: string; role: string; isActive: boolean };
    loans: {
        data: { id: number; code: string; book: string; status: string; requestedAt: string | null; dueAt: string | null; returnedAt: string | null; fineAmount: number }[];
        links: PaginationLink[];
    };
};

const formatDate = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(date)) : '—';

export default function AdminUserShow({ user, loans }: UserHistoryProps): ReactElement {
    return (
        <>
            <Head title={`Riwayat ${user.username}`} />
            <AdminLayout>
                <main className="mx-auto max-w-5xl">
                    <Link className="text-sm font-semibold text-sky-800 hover:underline" href="/admin/pengguna">Kembali ke pengguna</Link>
                    <section className="glass-card mt-4">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <p className="text-sm font-semibold text-sky-800">Riwayat anggota</p>
                                <h1 className="mt-1 text-2xl font-bold text-slate-950">{user.username}</h1>
                                <p className="mt-2 text-sm text-slate-600">{user.email} · {user.nis ? `NIS ${user.nis}` : 'Tanpa NIS'}</p>
                                <p className="mt-1 text-sm text-slate-600">{user.role === 'admin' ? 'Admin' : 'Pengguna'} · {user.isActive ? 'Aktif' : 'Nonaktif'}</p>
                            </div>
                            <Link className="inline-flex min-h-11 items-center rounded-xl border border-sky-200 px-4 text-sm font-semibold text-sky-900" href={`/admin/pengguna/${user.id}/ubah`}>Ubah akun</Link>
                        </div>
                    </section>
                    <section className="mt-6 grid gap-3">
                        <h2 className="text-xl font-bold text-slate-950">Riwayat peminjaman</h2>
                        {loans.data.map((loan) => (
                            <article className="glass-card flex flex-wrap justify-between gap-3" key={loan.id}>
                                <div>
                                    <p className="text-xs font-semibold text-sky-800">{loan.code}</p>
                                    <h3 className="mt-1 font-bold text-slate-900">{loan.book}</h3>
                                    <p className="mt-1 text-sm text-slate-600">Status: {loan.status} · Diajukan {formatDate(loan.requestedAt)}</p>
                                    {loan.dueAt && <p className="mt-1 text-sm text-slate-600">Jatuh tempo {formatDate(loan.dueAt)} · Dikembalikan {formatDate(loan.returnedAt)}</p>}
                                </div>
                                {loan.fineAmount > 0 && <p className="text-sm font-semibold text-red-700">Denda Rp{loan.fineAmount.toLocaleString('id-ID')}</p>}
                            </article>
                        ))}
                        {loans.data.length === 0 && <div className="glass-card py-10 text-center text-sm text-slate-600">Belum ada riwayat peminjaman.</div>}
                        <Pagination links={loans.links} />
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
