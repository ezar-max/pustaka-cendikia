import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import StatusBadge from '../../../Components/StatusBadge';
import AdminLayout from '../../../Layouts/AdminLayout';

type ReadingHistoryRow = {
    id: number;
    title: string;
    author: string;
    status: string;
    lastPage: number;
    pageCount: number | null;
    lastReadAt: string | null;
    completedAt: string | null;
};

type UserHistoryProps = {
    user: { id: number; username: string; nis: string | null; className: string | null; email: string; role: 'admin' | 'guru' | 'pengguna'; isActive: boolean };
    readingProgress: {
        data: ReadingHistoryRow[];
        links: PaginationLink[];
    };
};

const formatDate = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date)) : '—';

export default function AdminUserShow({ user, readingProgress }: UserHistoryProps): ReactElement {
    const columns: DataTableColumn<ReadingHistoryRow>[] = [
        {
            key: 'title',
            label: 'Judul buku',
            render: (item) => (
                <div>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{item.author}</p>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status baca',
            render: (item) => <StatusBadge status={item.status} />,
        },
        {
            key: 'lastPage',
            label: 'Progres',
            render: (item) => <span className="text-slate-600 tabular-nums">{item.lastPage} / {item.pageCount ?? '—'} halaman</span>,
        },
        {
            key: 'lastReadAt',
            label: 'Terakhir dibaca',
            render: (item) => <span className="text-slate-600 tabular-nums">{formatDate(item.completedAt ?? item.lastReadAt)}</span>,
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
                                        {user.role === 'admin' ? 'Admin' : user.role === 'guru' ? 'Guru' : 'Pengguna'}
                                    </span>
                                </div>
                                <p className="mt-2 text-sm text-slate-600">
                                    {user.email} · {user.nis ? `NIS ${user.nis}` : 'Tanpa NIS'}{user.className ? ` · Kelas ${user.className}` : ''}
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="mt-6 space-y-3">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Aktivitas membaca</h2>
                            <p className="text-sm text-slate-500">Buku yang sedang dibaca dan bacaan yang sudah diselesaikan.</p>
                        </div>
                        <DataTable
                            columns={columns}
                            emptyMessage="Aktivitas membaca pengguna akan tercatat setelah ebook dibuka."
                            emptyTitle="Belum ada aktivitas membaca"
                            rows={readingProgress.data}
                        />
                        <div className="pt-2">
                            <Pagination links={readingProgress.links} />
                        </div>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
