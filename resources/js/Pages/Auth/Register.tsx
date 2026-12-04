import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactElement } from 'react';
import AuthIcon from '../../Components/AuthIcon';
import AuthShell from '../../Components/AuthShell';

export default function Register(): ReactElement {
    const form = useForm({
        username: '',
        nis: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [agreed, setAgreed] = useState(false);

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post('/register', { onFinish: () => form.reset('password', 'password_confirmation') });
    };

    return (
        <>
            <Head title="Daftar" />
            <AuthShell scrollFormOnDesktop>
                <div className="auth-register-content">
                <div className="auth-register-heading mb-5">
                    <h1 className="font-serif text-3xl font-bold text-slate-900">Daftar Anggota Baru</h1>
                    <p className="mt-1 text-sm text-slate-600">Lengkapi data berikut untuk membuat akun Pustaka Cendikia.</p>
                </div>
                <form className="space-y-3.5" onSubmit={submit}>
                    {[
                        { id: 'username', label: 'Nama pengguna', icon: 'user' as const, placeholder: 'Masukkan nama pengguna', autoComplete: 'username', type: 'text' },
                        { id: 'nis', label: 'NIS', icon: 'card' as const, placeholder: 'Masukkan NIS (contoh: 242510128)', autoComplete: 'off', type: 'text' },
                        { id: 'email', label: 'Email', icon: 'mail' as const, placeholder: 'nama@email.com', autoComplete: 'email', type: 'email' },
                    ].map((field) => (
                        <div key={field.id}>
                            <label className="mb-1 block text-sm font-semibold text-slate-800" htmlFor={field.id}>{field.label}</label>
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sky-600"><AuthIcon name={field.icon} /></span>
                                <input
                                    autoComplete={field.autoComplete}
                                    className="auth-control w-full py-2.5 pl-10 pr-4"
                                    id={field.id}
                                    inputMode={field.id === 'nis' ? 'numeric' : undefined}
                                    onChange={(event) => form.setData(field.id as 'username' | 'nis' | 'email', event.target.value)}
                                    placeholder={field.placeholder}
                                    required
                                    type={field.type}
                                    value={form.data[field.id as 'username' | 'nis' | 'email']}
                                />
                            </div>
                            {form.errors[field.id as 'username' | 'nis' | 'email'] && <p className="mt-1 text-xs font-medium text-red-600">{form.errors[field.id as 'username' | 'nis' | 'email']}</p>}
                        </div>
                    ))}
                    <div>
                        <label className="mb-1 block text-sm font-semibold text-slate-800" htmlFor="password">Kata sandi</label>
                        <div className="relative">
                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sky-600"><AuthIcon name="lock" /></span>
                            <input autoComplete="new-password" className="auth-control w-full py-2.5 pl-10 pr-11" id="password" onChange={(event) => form.setData('password', event.target.value)} placeholder="Minimal 8 karakter" required type={showPassword ? 'text' : 'password'} value={form.data.password} />
                            <button aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500 hover:text-sky-700" onClick={() => setShowPassword((visible) => !visible)} type="button"><AuthIcon name={showPassword ? 'eye-off' : 'eye'} /></button>
                        </div>
                        {form.data.password && (
                            <div className="mt-1.5">
                                <div className="mb-1 flex items-center justify-between text-xs"><span className="font-medium text-slate-600">Kekuatan kata sandi:</span><span className={`font-bold ${form.data.password.length < 6 ? 'text-red-600' : form.data.password.length < 8 ? 'text-sky-600' : 'text-sky-700'}`}>{form.data.password.length < 6 ? 'Lemah' : form.data.password.length < 8 ? 'Cukup' : 'Kuat'}</span></div>
                                <div className="grid h-1.5 grid-cols-3 gap-1.5"><span className={`rounded-full ${form.data.password.length >= 6 ? 'bg-sky-400' : 'bg-sky-100'}`} /><span className={`rounded-full ${form.data.password.length >= 8 ? 'bg-sky-500' : 'bg-sky-100'}`} /><span className={`rounded-full ${form.data.password.length >= 8 && /[A-Z]/.test(form.data.password) && /[0-9]/.test(form.data.password) ? 'bg-sky-600' : 'bg-sky-100'}`} /></div>
                            </div>
                        )}
                        {form.errors.password && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.password}</p>}
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-semibold text-slate-800" htmlFor="password_confirmation">Konfirmasi kata sandi</label>
                        <div className="relative">
                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sky-600"><AuthIcon name="shield" /></span>
                            <input autoComplete="new-password" className="auth-control w-full py-2.5 pl-10 pr-11" id="password_confirmation" onChange={(event) => form.setData('password_confirmation', event.target.value)} placeholder="Ulangi kata sandi Anda" required type={showPassword ? 'text' : 'password'} value={form.data.password_confirmation} />
                            <button aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500 hover:text-sky-700" onClick={() => setShowPassword((visible) => !visible)} type="button"><AuthIcon name={showPassword ? 'eye-off' : 'eye'} /></button>
                        </div>
                        {form.data.password_confirmation && (
                            <p className={`mt-1 flex items-center gap-1 text-xs font-semibold ${form.data.password_confirmation === form.data.password ? 'text-sky-700' : 'text-red-600'}`}>
                                <AuthIcon name="check" className="h-3.5 w-3.5" />{form.data.password_confirmation === form.data.password ? 'Kata sandi cocok' : 'Kata sandi tidak cocok'}
                            </p>
                        )}
                        {form.errors.password_confirmation && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.password_confirmation}</p>}
                    </div>
                    <label className="flex items-start gap-3 text-xs leading-5 text-slate-600">
                        <input checked={agreed} className="mt-0.5 h-4 w-4 shrink-0 rounded accent-sky-800" onChange={(event) => setAgreed(event.target.checked)} type="checkbox" />
                        Saya setuju menggunakan Pustaka Cendikia sesuai aturan perpustakaan sekolah.
                    </label>
                    <button className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60" disabled={form.processing || !agreed} type="submit">
                        <span>{form.processing ? 'Mendaftarkan Anggota...' : 'Daftar Anggota'}</span><AuthIcon name="user" />
                    </button>
                </form>
                </div>
            </AuthShell>
        </>
    );
}
