import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type AdminUserRow = {
    id: number;
    username: string;
    nis: string | null;
    email: string;
    role: 'admin' | 'pengguna';
    isActive: boolean;
    loansCount: number;
};

type UsersProps = {
    users: { data: AdminUserRow[]; links: PaginationLink[] };
    filters: { q: string; role: string; status: string };
};

export default function AdminUsersIndex({ users, filters }: UsersProps): ReactElement {
    const [search, setSearch] = useState(filters.q);
    const applyFilters = (changes: Partial<UsersProps['filters']>): void => {
        router.get('/admin/pengguna', { ...filters, ...changes }, { preserveState: true, preserveScroll: true, replace: true });
    };
    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        applyFilters({ q: search });
    };

    return (
        <>
            <Head title="Kelola pengguna" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <header className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-sky-800">Anggota perpustakaan</p>
                            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Kelola pengguna</h1>
                        </div>
                        <Link className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900" href="/admin/pengguna/tambah">
                            Tambah akun
                        </Link>
                    </header>
                    <form className="glass-card mt-6 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto_auto]" onSubmit={submit}>
                        <label className="sr-only" htmlFor="user-search">Cari nama, NIS, atau email</label>
                        <input className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4" id="user-search" onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, NIS, atau email" value={search} />
                        <select aria-label="Filter peran" className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4" onChange={(event) => applyFilters({ role: event.target.value })} value={filters.role}>
                            <option value="">Semua peran</option><option value="pengguna">Pengguna</option><option value="admin">Admin</option>
                        </select>
                        <select aria-label="Filter status akun" className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4" onChange={(event) => applyFilters({ status: event.target.value })} value={filters.status}>
                            <option value="">Semua status</option><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option>
                        </select>
                        <button className="min-h-12 rounded-xl bg-sky-800 px-6 font-semibold text-white hover:bg-sky-900" type="submit">Cari</button>
                    </form>
                    <section className="mt-5 grid gap-3">
                        {users.data.map((user) => (
                            <article className="glass-card flex flex-wrap items-center justify-between gap-4" key={user.id}>
                                <div>
                                    <h2 className="font-bold text-slate-950">{user.username}</h2>
                                    <p className="mt-1 text-sm text-slate-600">{user.email} · {user.nis ? `NIS ${user.nis}` : 'Tanpa NIS'}</p>
                                    <p className="mt-1 text-xs text-slate-500">{user.role === 'admin' ? 'Admin' : 'Pengguna'} · {user.isActive ? 'Aktif' : 'Nonaktif'} · {user.loansCount} riwayat peminjaman</p>
                                </div>
                                <div className="flex flex-wrap gap-3 text-sm font-semibold">
                                    <Link className="text-sky-800 hover:underline" href={`/admin/pengguna/${user.id}`}>Riwayat</Link>
                                    <Link className="text-sky-800 hover:underline" href={`/admin/pengguna/${user.id}/ubah`}>Ubah / reset password</Link>
                                    <button className={user.isActive ? 'text-red-700 hover:underline' : 'text-emerald-800 hover:underline'} onClick={() => router.post(`/admin/pengguna/${user.id}/status`)} type="button">
                                        {user.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                    </button>
                                </div>
                            </article>
                        ))}
                        {users.data.length === 0 && <div className="glass-card py-12 text-center text-slate-600">Tidak ada akun yang cocok.</div>}
                    </section>
                    <div className="mt-6"><Pagination links={users.links} /></div>
                </main>
            </AdminLayout>
        </>
    );
}
