import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactElement } from 'react';
import AuthIcon from '../../Components/AuthIcon';
import AuthShell from '../../Components/AuthShell';

export default function Login(): ReactElement {
    const form = useForm({ nis: '', email: '', password: '', remember: false });
    const [showPassword, setShowPassword] = useState(false);

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post('/login', { onFinish: () => form.reset('password') });
    };

    return (
        <>
            <Head title="Masuk" />
            <AuthShell>
                <div className="mb-7">
                    <h1 className="font-serif text-3xl font-bold text-slate-900 sm:text-4xl">Masuk ke Perpustakaan</h1>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">Gunakan <strong>NIS</strong> atau <strong>Email</strong> dan kata sandi Anda untuk mengakses koleksi Pustaka Cendikia.</p>
                </div>
                <form className="space-y-5" onSubmit={submit}>
                    <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-800" htmlFor="nis">NIS atau Email</label>
                        <div className="relative">
                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sky-600"><AuthIcon name="card" /></span>
                            <input autoComplete="username" className="auth-control w-full py-3 pl-10 pr-4" id="nis" onChange={(event) => form.setData('nis', event.target.value)} placeholder="Masukkan NIS atau email" required type="text" value={form.data.nis} />
                        </div>
                        {form.errors.nis && <p className="mt-1.5 text-xs font-medium text-red-600">{form.errors.nis}</p>}
                        {form.errors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{form.errors.email}</p>}
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-800" htmlFor="password">Kata sandi</label>
                        <div className="relative">
                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sky-600"><AuthIcon name="lock" /></span>
                            <input autoComplete="current-password" className="auth-control w-full py-3 pl-10 pr-11" id="password" onChange={(event) => form.setData('password', event.target.value)} placeholder="Masukkan kata sandi Anda" required type={showPassword ? 'text' : 'password'} value={form.data.password} />
                            <button aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3.5 text-slate-500 hover:text-sky-700" onClick={() => setShowPassword((visible) => !visible)} type="button">
                                <AuthIcon name={showPassword ? 'eye-off' : 'eye'} />
                            </button>
                        </div>
                        {form.errors.password && <p className="mt-1.5 text-xs font-medium text-red-600">{form.errors.password}</p>}
                    </div>
                    <div className="flex items-center justify-end">
                        <Link className="text-sm font-semibold text-sky-700 hover:text-sky-900 hover:underline" href="/forgot-password">Lupa kata sandi?</Link>
                    </div>
                    <button className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60" disabled={form.processing} type="submit">
                        <span>{form.processing ? 'Memverifikasi...' : 'Masuk'}</span><AuthIcon name="arrow" />
                    </button>
                </form>
                <p className="mt-6 text-center text-sm text-slate-600">Belum memiliki kartu anggota? <Link className="ml-1 font-bold text-sky-700 hover:text-sky-900 hover:underline" href="/register">Daftar sekarang</Link></p>
            </AuthShell>
        </>
    );
}
