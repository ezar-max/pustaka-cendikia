import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import FormField from '../../Components/FormField';

export default function Register(): ReactElement {
    const form = useForm({
        username: '',
        nis: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post('/register', { onFinish: () => form.reset('password', 'password_confirmation') });
    };

    return (
        <>
            <Head title="Daftar" />
            <main className="auth-page flex min-h-screen items-center justify-center px-5 py-10">
                <section className="glass-card auth-card w-full max-w-lg p-6 sm:p-9">
                    <Link className="inline-flex items-center gap-3 text-sm font-bold text-slate-900" href="/">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-800 text-white">P</span>
                        Pustaka Cendikia
                    </Link>
                    <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-950">Buat akun pengguna</h1>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                        Daftarkan data diri untuk mulai menggunakan perpustakaan.
                    </p>
                    <form className="mt-7 space-y-5" onSubmit={submit}>
                        <FormField
                            autoComplete="username"
                            error={form.errors.username}
                            id="username"
                            label="Nama pengguna"
                            onChange={(event) => form.setData('username', event.target.value)}
                            required
                            value={form.data.username}
                        />
                        <FormField
                            autoComplete="off"
                            error={form.errors.nis}
                            id="nis"
                            label="NIS"
                            onChange={(event) => form.setData('nis', event.target.value)}
                            required
                            value={form.data.nis}
                        />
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
                            autoComplete="new-password"
                            error={form.errors.password}
                            id="password"
                            label="Kata sandi"
                            onChange={(event) => form.setData('password', event.target.value)}
                            required
                            type="password"
                            value={form.data.password}
                        />
                        <FormField
                            autoComplete="new-password"
                            error={form.errors.password_confirmation}
                            id="password_confirmation"
                            label="Konfirmasi kata sandi"
                            onChange={(event) => form.setData('password_confirmation', event.target.value)}
                            required
                            type="password"
                            value={form.data.password_confirmation}
                        />
                        <button
                            className="min-h-12 w-full rounded-xl bg-sky-800 px-5 font-semibold text-white transition hover:bg-sky-900 disabled:cursor-not-allowed disabled:opacity-60"
                            disabled={form.processing}
                            type="submit"
                        >
                            {form.processing ? 'Membuat akun...' : 'Daftar'}
                        </button>
                    </form>
                    <p className="mt-6 text-center text-sm text-slate-600">
                        Sudah punya akun?{' '}
                        <Link className="font-semibold text-sky-800 underline-offset-4 hover:underline" href="/login">
                            Masuk
                        </Link>
                    </p>
                </section>
            </main>
        </>
    );
}
