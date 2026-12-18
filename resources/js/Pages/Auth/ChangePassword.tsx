import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import AuthIcon from '../../Components/AuthIcon';
import AuthShell from '../../Components/AuthShell';

type ChangePasswordProps = {
    username: string;
};

export default function ChangePassword({ username }: ChangePasswordProps): ReactElement {
    const form = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.put('/ganti-password-awal', {
            onFinish: () => form.reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Ganti kata sandi" />
            <AuthShell>
                <div className="rounded-[1.75rem] border border-white/90 bg-white/85 p-5 shadow-xl shadow-sky-950/5 backdrop-blur-xl sm:p-8">
                    <div className="mb-6">
                        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-800">
                            <AuthIcon name="shield" className="h-3.5 w-3.5" />
                            Keamanan akun
                        </p>
                        <h1 className="font-serif text-3xl font-bold text-slate-900">Ganti kata sandi awal</h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Halo, {username}. Untuk melanjutkan, buat kata sandi baru yang belum pernah digunakan sebelumnya.
                        </p>
                    </div>

                    <form className="space-y-5" onSubmit={submit}>
                        {([
                            { id: 'current_password', label: 'Kata sandi awal', placeholder: 'Masukkan kata sandi dari guru' },
                            { id: 'password', label: 'Kata sandi baru', placeholder: 'Minimal 8 karakter' },
                            { id: 'password_confirmation', label: 'Konfirmasi kata sandi baru', placeholder: 'Ulangi kata sandi baru' },
                        ] as const).map((field) => (
                            <div key={field.id}>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-800" htmlFor={field.id}>
                                    {field.label}
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sky-600">
                                        <AuthIcon name="lock" />
                                    </span>
                                    <input
                                        autoComplete={field.id === 'password' || field.id === 'password_confirmation' ? 'new-password' : 'current-password'}
                                        className="auth-control w-full py-3 pl-10 pr-11"
                                        id={field.id}
                                        minLength={field.id === 'current_password' ? undefined : 8}
                                        onChange={(event) => form.setData(field.id, event.target.value)}
                                        placeholder={field.placeholder}
                                        required
                                        type="password"
                                        value={form.data[field.id]}
                                    />
                                </div>
                                {form.errors[field.id] && <p className="mt-1.5 text-xs font-medium text-red-600">{form.errors[field.id]}</p>}
                            </div>
                        ))}

                        <button
                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-700 to-cyan-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition hover:from-sky-800 hover:to-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
                            disabled={form.processing}
                            type="submit"
                        >
                            {form.processing ? 'Menyimpan...' : 'Simpan kata sandi baru'}
                        </button>
                    </form>
                </div>
            </AuthShell>
        </>
    );
}
