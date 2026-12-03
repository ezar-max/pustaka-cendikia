import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import FormField from '../../../Components/FormField';
import AdminLayout from '../../../Layouts/AdminLayout';

type ManagedUser = {
    id: number;
    username: string;
    nis: string | null;
    email: string;
    role: 'admin' | 'pengguna';
    isActive: boolean;
} | null;

type UserFields = {
    username: string;
    nis: string;
    email: string;
    role: 'admin' | 'pengguna';
    password: string;
    password_confirmation: string;
};

export default function AdminUserForm({ user }: { user: ManagedUser }): ReactElement {
    const form = useForm<UserFields>({
        username: user?.username ?? '',
        nis: user?.nis ?? '',
        email: user?.email ?? '',
        role: user?.role ?? 'pengguna',
        password: '',
        password_confirmation: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        if (user) {
            form.put(`/admin/pengguna/${user.id}`);
        } else {
            form.post('/admin/pengguna');
        }
    };

    return (
        <>
            <Head title={user ? 'Ubah akun pengguna' : 'Tambah akun'} />
            <AdminLayout>
                <main className="mx-auto max-w-3xl">
                    <Link className="text-sm font-semibold text-sky-800 hover:underline" href="/admin/pengguna">Kembali ke pengguna</Link>
                    <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{user ? 'Ubah akun pengguna' : 'Tambah akun'}</h1>
                    <form className="glass-card mt-6 grid gap-5" onSubmit={submit}>
                        <FormField autoComplete="off" error={form.errors.username} id="username" label="Nama pengguna" onChange={(event) => form.setData('username', event.target.value)} required value={form.data.username} />
                        <FormField autoComplete="off" error={form.errors.nis} id="nis" label="NIS" onChange={(event) => form.setData('nis', event.target.value)} required={form.data.role === 'pengguna'} value={form.data.nis} />
                        <FormField autoComplete="email" error={form.errors.email} id="email" label="Email" onChange={(event) => form.setData('email', event.target.value)} required type="email" value={form.data.email} />
                        <label className="grid gap-2 text-sm font-semibold text-slate-800" htmlFor="role">
                            Peran
                            <select className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4" id="role" onChange={(event) => form.setData('role', event.target.value as UserFields['role'])} value={form.data.role}>
                                <option value="pengguna">Pengguna</option>
                                <option value="admin">Admin</option>
                            </select>
                            {form.errors.role && <span className="font-normal text-red-700">{form.errors.role}</span>}
                        </label>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField autoComplete="new-password" error={form.errors.password} id="password" label={user ? 'Password baru (opsional)' : 'Password'} minLength={8} onChange={(event) => form.setData('password', event.target.value)} required={!user} type="password" value={form.data.password} />
                            <FormField autoComplete="new-password" error={form.errors.password_confirmation} id="password_confirmation" label="Konfirmasi password" minLength={8} onChange={(event) => form.setData('password_confirmation', event.target.value)} required={!user || form.data.password.length > 0} type="password" value={form.data.password_confirmation} />
                        </div>
                        {user && <p className="-mt-3 text-xs text-slate-500">Isi password baru untuk melakukan reset. Biarkan kosong jika tidak ingin mengganti password.</p>}
                        <div className="flex flex-wrap gap-3">
                            <button className="min-h-12 rounded-xl bg-sky-800 px-6 font-semibold text-white hover:bg-sky-900 disabled:opacity-60" disabled={form.processing} type="submit">
                                {form.processing ? 'Menyimpan…' : 'Simpan akun'}
                            </button>
                            <Link className="inline-flex min-h-12 items-center rounded-xl border border-sky-200 px-5 font-semibold text-slate-700" href="/admin/pengguna">Batal</Link>
                        </div>
                    </form>
                </main>
            </AdminLayout>
        </>
    );
}
