import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import Modal from '../../../Components/Modal';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import StatusBadge from '../../../Components/StatusBadge';
import AdminLayout from '../../../Layouts/AdminLayout';

type AdminUserRow = {
    id: number;
    username: string;
    nis: string | null;
    className: string | null;
    email: string;
    role: 'admin' | 'guru' | 'pengguna';
    isActive: boolean;
    readingBooksCount: number;
};

type UsersProps = {
    users: { data: AdminUserRow[]; links: PaginationLink[] };
    filters: { q: string; role: string; status: string };
    canAssignElevatedRoles: boolean;
};

export default function AdminUsersIndex({ users, filters, canAssignElevatedRoles }: UsersProps): ReactElement {
    const [search, setSearch] = useState(filters.q);
    const [userToToggle, setUserToToggle] = useState<AdminUserRow | null>(null);
    const hasActiveFilter = Boolean(filters.q || filters.role || filters.status);

    const applyFilters = (changes: Partial<UsersProps['filters']>): void => {
        router.get('/admin/pengguna', { ...filters, ...changes }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        applyFilters({ q: search });
    };

    const confirmToggleStatus = (): void => {
        if (!userToToggle) {
            return;
        }

        router.post(`/admin/pengguna/${userToToggle.id}/status`, {}, {
            preserveScroll: true,
            onFinish: () => setUserToToggle(null),
        });
    };

    const columns: DataTableColumn<AdminUserRow>[] = [
        {
            key: 'username',
            label: 'Pengguna',
            render: (user) => (
                <div className="flex items-center gap-3 text-left">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-xs font-semibold text-sky-800 ring-1 ring-inset ring-sky-200/70">
                        {user.username.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{user.username}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                </div>
            ),
        },
        {
            key: 'nis',
            label: 'NIS',
            render: (user) => <span className="text-slate-600 tabular-nums">{user.nis || '—'}</span>,
        },
        {
            key: 'className',
            label: 'Kelas',
            render: (user) => <span className="text-slate-600">{user.className || '—'}</span>,
        },
        {
            key: 'role',
            label: 'Peran',
            render: (user) => (
                <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                        user.role === 'admin'
                            ? 'bg-sky-50 text-sky-800 ring-sky-700/20'
                            : user.role === 'guru'
                              ? 'bg-cyan-50 text-cyan-800 ring-cyan-700/20'
                              : 'bg-slate-100 text-slate-700 ring-slate-200'
                    }`}
                >
                    {user.role === 'admin' ? 'Admin' : user.role === 'guru' ? 'Guru' : 'Pengguna'}
                </span>
            ),
        },
        {
            key: 'isActive',
            label: 'Status',
            render: (user) => <StatusBadge status={user.isActive ? 'aktif' : 'nonaktif'} />,
        },
        {
            key: 'readingBooksCount',
            label: 'Buku dibaca',
            render: (user) => <span className="text-slate-600 tabular-nums">{user.readingBooksCount} judul</span>,
        },
        {
            key: 'id',
            label: 'Tindakan',
            align: 'right',
            render: (user) => (
                <div className="inline-flex flex-wrap items-center justify-end gap-2">
                    <Link
                        className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                        href={`/admin/pengguna/${user.id}`}
                    >
                        Riwayat
                    </Link>
                    <Link
                        className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                        href={`/admin/pengguna/${user.id}/ubah`}
                    >
                        Ubah
                    </Link>
                    <button
                        className={`inline-flex min-h-9 items-center rounded-lg border bg-white px-3 text-xs font-semibold transition ${
                            user.isActive
                                ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                                : 'border-sky-200 text-sky-700 hover:bg-sky-50'
                        }`}
                        onClick={() => setUserToToggle(user)}
                        type="button"
                    >
                        {user.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Kelola pengguna" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        actions={
                            <Link
                                className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900"
                                href="/admin/pengguna/tambah"
                            >
                                Tambah akun
                            </Link>
                        }
                        description="Kelola akun pengguna, guru, dan administrator, atur akses, serta tinjau aktivitas membaca."
                        eyebrow="Anggota perpustakaan"
                        title="Kelola pengguna"
                    />

                    <form
                        className={`glass-card mt-6 grid gap-3 ${
                            canAssignElevatedRoles
                                ? 'md:grid-cols-[minmax(0,1fr)_10.5rem_10.5rem_auto]'
                                : 'md:grid-cols-[minmax(0,1fr)_10.5rem_auto]'
                        }`}
                        onSubmit={submit}
                    >
                        <label className="sr-only" htmlFor="user-search">
                            Cari nama, NIS, atau email
                        </label>
                        <input
                            className="control-surface min-h-11"
                            id="user-search"
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari nama pengguna, NIS, atau email..."
                            value={search}
                        />
                        {canAssignElevatedRoles && <select
                            aria-label="Filter peran"
                            className="control-surface min-h-11"
                            onChange={(event) => applyFilters({ role: event.target.value })}
                            value={filters.role}
                        >
                            <option value="">Semua peran</option>
                            <option value="pengguna">Pengguna</option>
                            <option value="guru">Guru</option>
                            <option value="admin">Admin</option>
                        </select>}
                        <select
                            aria-label="Filter status akun"
                            className="control-surface min-h-11"
                            onChange={(event) => applyFilters({ status: event.target.value })}
                            value={filters.status}
                        >
                            <option value="">Semua status</option>
                            <option value="aktif">Aktif</option>
                            <option value="nonaktif">Nonaktif</option>
                        </select>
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
                                    href="/admin/pengguna"
                                >
                                    Reset
                                </Link>
                            )}
                        </div>
                    </form>

                    <div className="mt-5">
                        <DataTable
                            columns={columns}
                            emptyMessage="Coba ubah filter pencarian atau buat akun pengguna baru."
                            emptyTitle="Tidak ada akun yang cocok"
                            rows={users.data}
                        />
                    </div>
                    <div className="mt-6">
                        <Pagination links={users.links} />
                    </div>
                </main>
            </AdminLayout>

            <Modal
                description={
                    userToToggle?.isActive
                        ? 'Akun nonaktif tidak dapat masuk ke sistem sampai diaktifkan kembali.'
                        : 'Akun aktif dapat masuk dan menggunakan layanan perpustakaan.'
                }
                onClose={() => setUserToToggle(null)}
                open={Boolean(userToToggle)}
                title={userToToggle?.isActive ? 'Nonaktifkan akun?' : 'Aktifkan kembali akun?'}
            >
                <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    Akun: <strong className="font-semibold text-slate-900">{userToToggle?.username}</strong> ({userToToggle?.email})
                </p>
                <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                    <button
                        className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        onClick={() => setUserToToggle(null)}
                        type="button"
                    >
                        Batal
                    </button>
                    <button
                        className={`inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-white transition ${
                            userToToggle?.isActive ? 'bg-rose-700 hover:bg-rose-800' : 'bg-sky-800 hover:bg-sky-900'
                        }`}
                        onClick={confirmToggleStatus}
                        type="button"
                    >
                        {userToToggle?.isActive ? 'Ya, nonaktifkan' : 'Ya, aktifkan'}
                    </button>
                </div>
            </Modal>
        </>
    );
}
