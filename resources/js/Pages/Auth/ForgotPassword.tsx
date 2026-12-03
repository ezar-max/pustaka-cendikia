import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import FormField from '../../Components/FormField';

type PageProps = { flash?: { status?: string } };

export default function ForgotPassword(): ReactElement {
    const { props } = usePage<PageProps>();
    const form = useForm({ email: '' });
    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post('/forgot-password');
    };

    return (
        <>
            <Head title="Lupa kata sandi" />
            <main className="auth-page flex min-h-screen items-center justify-center px-5 py-10">
                <section className="glass-card auth-card w-full max-w-md p-6 sm:p-9">
                    <Link className="inline-flex items-center gap-3 text-sm font-bold text-slate-900" href="/">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-800 text-white">P</span>
                        Pustaka Cendikia
                    </Link>
                    <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-950">Lupa kata sandi?</h1>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Masukkan email akun untuk menerima tautan pengaturan ulang.</p>
                    {props.flash?.status && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{props.flash.status}</p>}
                    <form className="mt-6 space-y-5" onSubmit={submit}>
                        <FormField autoComplete="email" error={form.errors.email} id="email" label="Email" onChange={(event) => form.setData('email', event.target.value)} required type="email" value={form.data.email} />
                        <button className="min-h-12 w-full rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900" disabled={form.processing} type="submit">
                            Kirim tautan
                        </button>
                    </form>
                    <p className="mt-5 text-center text-sm"><Link className="font-semibold text-sky-800 hover:underline" href="/login">Kembali ke masuk</Link></p>
                </section>
            </main>
        </>
    );
}
