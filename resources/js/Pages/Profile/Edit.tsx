import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import FormField from '../../Components/FormField';
import AdminLayout from '../../Layouts/AdminLayout';
import UserLayout from '../../Layouts/UserLayout';

type ProfileData = {
    username: string;
    email: string;
    nis: string | null;
};

export default function ProfileEdit({ user, role }: { user: ProfileData; role: 'admin' | 'pengguna' }): ReactElement {
    const profile = useForm({ username: user.username, email: user.email, nis: user.nis ?? '' });
    const password = useForm({ current_password: '', password: '', password_confirmation: '' });
    const Layout = role === 'admin' ? AdminLayout : UserLayout;

    const updateProfile = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        profile.put('/profil');
    };
    const updatePassword = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        password.put('/profil/kata-sandi', { onSuccess: () => password.reset() });
    };

    return (
        <>
            <Head title="Profil saya" />
            <Layout>
                <main className="mx-auto max-w-3xl">
                    <p className="text-sm font-semibold text-sky-800">Pengaturan akun</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Profil saya</h1>
                    <form className="glass-card mt-6 space-y-4" onSubmit={updateProfile}>
                        <h2 className="text-lg font-bold text-slate-900">Informasi akun</h2>
                        <FormField error={profile.errors.username} id="profile-username" label="Nama pengguna" onChange={(event) => profile.setData('username', event.target.value)} required value={profile.data.username} />
                        <FormField error={profile.errors.email} id="profile-email" label="Email" onChange={(event) => profile.setData('email', event.target.value)} required type="email" value={profile.data.email} />
                        <FormField error={profile.errors.nis} id="profile-nis" label="NIS (opsional)" onChange={(event) => profile.setData('nis', event.target.value)} value={profile.data.nis} />
                        <button className="min-h-11 rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900" disabled={profile.processing} type="submit">Simpan profil</button>
                    </form>

                    <form className="glass-card mt-5 space-y-4" onSubmit={updatePassword}>
                        <h2 className="text-lg font-bold text-slate-900">Ubah kata sandi</h2>
                        <FormField autoComplete="current-password" error={password.errors.current_password} id="current-password" label="Kata sandi saat ini" onChange={(event) => password.setData('current_password', event.target.value)} required type="password" value={password.data.current_password} />
                        <FormField autoComplete="new-password" error={password.errors.password} id="new-password" label="Kata sandi baru" onChange={(event) => password.setData('password', event.target.value)} required type="password" value={password.data.password} />
                        <FormField autoComplete="new-password" error={password.errors.password_confirmation} id="new-password-confirmation" label="Ulangi kata sandi baru" onChange={(event) => password.setData('password_confirmation', event.target.value)} required type="password" value={password.data.password_confirmation} />
                        <button className="min-h-11 rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900" disabled={password.processing} type="submit">Ubah kata sandi</button>
                    </form>
                </main>
            </Layout>
        </>
    );
}
