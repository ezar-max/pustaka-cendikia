import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import FormField from '../../../Components/FormField';
import AdminLayout from '../../../Layouts/AdminLayout';

type ManagedUser = {
    id: number;
    username: string;
    nis: string | null;
    className: string | null;
    email: string;
    role: 'admin' | 'guru' | 'pengguna';
    isActive: boolean;
} | null;

type UserFields = {
    username: string;
    nis: string;
    class_name: string;
    email: string;
    role: 'admin' | 'guru' | 'pengguna';
    password: string;
    password_confirmation: string;
};

export default function AdminUserForm({
    user,
    canAssignElevatedRoles,
}: {
    user: ManagedUser;
    canAssignElevatedRoles: boolean;
}): ReactElement {
    const form = useForm<UserFields>({
        username: user?.username ?? '',
        nis: user?.nis ?? '',
        class_name: user?.className ?? '',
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
                    <AdminPageHeader
                        backHref="/admin/pengguna"
                        backLabel="Kembali ke daftar pengguna"
                        description={
                            user
                                ? 'Perbarui detail identitas, peran, atau atur ulang kata sandi akun.'
                                : 'Buat akun baru untuk anggota perpustakaan, guru, atau administrator.'
                        }
                        eyebrow="Anggota perpustakaan"
                        title={user ? 'Ubah akun pengguna' : 'Tambah akun baru'}
                    />

                    <form className="mt-6 space-y-6" onSubmit={submit}>
                        <section className="glass-card space-y-5 p-6">
                            <div className="border-b border-slate-100 pb-3">
                                <h2 className="text-base font-semibold text-slate-900">Identitas akun</h2>
                                <p className="mt-0.5 text-xs text-slate-500">Username, email, dan NIS harus unik di seluruh sistem.</p>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField
                                    autoComplete="off"
                                    error={form.errors.username}
                                    id="username"
                                    label="Nama pengguna"
                                    onChange={(event) => form.setData('username', event.target.value)}
                                    required
                                    value={form.data.username}
                                />
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-slate-700" htmlFor="role">
                                        Peran akun
                                    </label>
                                    <select
                                        className="control-surface min-h-11"
                                        id="role"
                                        onChange={(event) => form.setData('role', event.target.value as UserFields['role'])}
                                        value={form.data.role}
                                    >
                                        <option value="pengguna">Pengguna</option>
                                        {canAssignElevatedRoles && (
                                            <>
                                                <option value="guru">Guru</option>
                                                <option value="admin">Admin</option>
                                            </>
                                        )}
                                    </select>
                                    {form.errors.role && <p className="text-xs font-medium text-rose-700">{form.errors.role}</p>}
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField
                                    autoComplete="email"
                                    error={form.errors.email}
                                    id="email"
                                    label="Email"
                                    onChange={(event) => form.setData('email', event.target.value)}
                                    required
                                    type="email"
                                    value={form.data.email}
                                />
                                <FormField
                                    autoComplete="off"
                                    error={form.errors.nis}
                                    hint={form.data.role === 'pengguna' ? 'Nomor Induk Siswa anggota.' : 'Tidak diperlukan untuk akun guru atau admin.'}
                                    id="nis"
                                    label="NIS"
                                    onChange={(event) => form.setData('nis', event.target.value)}
                                    required={form.data.role === 'pengguna'}
                                    value={form.data.nis}
                                />
                                <FormField
                                    autoComplete="off"
                                    error={form.errors.class_name}
                                    hint={form.data.role === 'pengguna' ? 'Contoh: X IPA 1' : 'Tidak diperlukan untuk akun guru atau admin.'}
                                    id="class_name"
                                    label="Kelas"
                                    onChange={(event) => form.setData('class_name', event.target.value)}
                                    required={form.data.role === 'pengguna'}
                                    value={form.data.class_name}
                                />
                            </div>
                        </section>

                        <section className="glass-card space-y-5 p-6">
                            <div className="border-b border-slate-100 pb-3">
                                <h2 className="text-base font-semibold text-slate-900">
                                    {user ? 'Reset kata sandi' : 'Kata sandi awal'}
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    {user
                                        ? 'Isi kedua kolom di bawah hanya jika ingin mengganti kata sandi akun ini.'
                                        : 'Minimal 8 karakter untuk keamanan akun.'}
                                </p>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField
                                    autoComplete="new-password"
                                    error={form.errors.password}
                                    id="password"
                                    label={user ? 'Password baru (opsional)' : 'Password'}
                                    minLength={8}
                                    onChange={(event) => form.setData('password', event.target.value)}
                                    required={!user}
                                    type="password"
                                    value={form.data.password}
                                />
                                <FormField
                                    autoComplete="new-password"
                                    error={form.errors.password_confirmation}
                                    id="password_confirmation"
                                    label="Konfirmasi password"
                                    minLength={8}
                                    onChange={(event) => form.setData('password_confirmation', event.target.value)}
                                    required={!user || form.data.password.length > 0}
                                    type="password"
                                    value={form.data.password_confirmation}
                                />
                            </div>
                        </section>

                        <div className="flex flex-wrap items-center justify-end gap-3">
                            <Link
                                className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                href="/admin/pengguna"
                            >
                                Batal
                            </Link>
                            <button
                                className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-6 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900 disabled:opacity-50"
                                disabled={form.processing}
                                type="submit"
                            >
                                {form.processing ? 'Menyimpan...' : user ? 'Simpan perubahan' : 'Buat akun'}
                            </button>
                        </div>
                    </form>
                </main>
            </AdminLayout>
        </>
    );
}
