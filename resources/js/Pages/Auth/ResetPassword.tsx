import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import FormField from '../../Components/FormField';

export default function ResetPassword({ token, email }: { token: string; email: string }): ReactElement {
    const form = useForm({ token, email, password: '', password_confirmation: '' });
    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post('/reset-password', { onSuccess: () => form.reset('password', 'password_confirmation') });
    };

    return (
        <>
            <Head title="Atur ulang kata sandi" />
            <main className="auth-page flex min-h-screen items-center justify-center px-5 py-10">
                <section className="glass-card auth-card w-full max-w-md p-6 sm:p-9">
                    <Link className="inline-flex items-center gap-3 text-sm font-bold text-slate-900" href="/">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-800 text-white">P</span>
                        Pustaka Cendikia
                    </Link>
                    <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-950">Atur ulang kata sandi</h1>
                    <form className="mt-6 space-y-5" onSubmit={submit}>
                        <FormField autoComplete="email" error={form.errors.email} id="email" label="Email" onChange={(event) => form.setData('email', event.target.value)} required type="email" value={form.data.email} />
                        <FormField autoComplete="new-password" error={form.errors.password} id="password" label="Kata sandi baru" onChange={(event) => form.setData('password', event.target.value)} required type="password" value={form.data.password} />
                        <FormField autoComplete="new-password" error={form.errors.password_confirmation} id="password-confirmation" label="Ulangi kata sandi baru" onChange={(event) => form.setData('password_confirmation', event.target.value)} required type="password" value={form.data.password_confirmation} />
                        <button className="min-h-12 w-full rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900" disabled={form.processing} type="submit">
                            Simpan kata sandi
                        </button>
                    </form>
                </section>
            </main>
        </>
    );
}
