import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import FormField from '../../Components/FormField';

export default function Login(): ReactElement {
    const form = useForm({ email: '', password: '', remember: false });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post('/login', { onFinish: () => form.reset('password') });
    };

    return (
        <>
            <Head title="Masuk" />
            <main className="auth-page flex min-h-screen items-center justify-center px-5 py-10">
                <section className="glass-card auth-card w-full max-w-md p-6 sm:p-9">
                    <Link className="inline-flex items-center gap-3 text-sm font-bold text-slate-900" href="/">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-800 text-white">P</span>
                        Pustaka Cendikia
                    </Link>
                    <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-950">Masuk ke akun</h1>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                        Masukkan email dan kata sandi untuk melanjutkan.
                    </p>
                    <form className="mt-7 space-y-5" onSubmit={submit}>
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
                            autoComplete="current-password"
                            error={form.errors.password}
                            id="password"
                            label="Kata sandi"
                            onChange={(event) => form.setData('password', event.target.value)}
                            required
                            type="password"
                            value={form.data.password}
                        />
                        <label className="flex min-h-11 items-center gap-3 text-sm text-slate-700">
                            <input
                                checked={form.data.remember}
                                className="h-4 w-4 accent-sky-800"
                                onChange={(event) => form.setData('remember', event.target.checked)}
                                type="checkbox"
                            />
                            Ingat saya
                        </label>
                        <button
                            className="min-h-12 w-full rounded-xl bg-sky-800 px-5 font-semibold text-white transition hover:bg-sky-900 disabled:cursor-not-allowed disabled:opacity-60"
                            disabled={form.processing}
                            type="submit"
                        >
                            {form.processing ? 'Sedang masuk...' : 'Masuk'}
                        </button>
                    </form>
                    <p className="mt-4 text-center text-sm">
                        <Link className="font-semibold text-sky-800 underline-offset-4 hover:underline" href="/forgot-password">
                            Lupa kata sandi?
                        </Link>
                    </p>
                    <p className="mt-6 text-center text-sm text-slate-600">
                        Belum punya akun?{' '}
                        <Link className="font-semibold text-sky-800 underline-offset-4 hover:underline" href="/register">
                            Daftar sekarang
                        </Link>
                    </p>
                </section>
            </main>
        </>
    );
}
