import { Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import AuthIcon from './AuthIcon';

type AuthShellProps = {
    children: ReactNode;
    scrollFormOnDesktop?: boolean;
};

export default function AuthShell({ children, scrollFormOnDesktop = false }: AuthShellProps): ReactElement {
    return (
        <main className="auth-new-page flex h-[100dvh] w-full flex-col overflow-hidden bg-white text-slate-900 lg:flex-row">
            <aside className="auth-left-panel relative hidden w-full shrink-0 flex-col justify-between overflow-hidden border-b border-sky-100 px-6 pb-8 pt-0 lg:flex lg:w-[48%] lg:border-b-0 lg:border-r lg:px-12 lg:pb-10 sm:px-10 sm:pb-10">
                <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-10">
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-700">Gerbang pengetahuan sekolah</p>
                    <h2 className="mt-5 max-w-xl font-serif text-4xl font-bold leading-[1.12] tracking-tight text-sky-950 sm:text-5xl lg:text-6xl">
                        Temukan cerita baru.
                    </h2>
                    <p className="mt-6 max-w-md text-base leading-7 text-slate-600 sm:text-lg">
                        Jelajahi koleksi, pinjam buku, dan lanjutkan langkah belajarmu bersama Pustaka Cendikia.
                    </p>
                    <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-sky-800">
                        <span className="h-px w-12 bg-sky-400" />
                        Membaca membuka banyak kemungkinan
                    </div>
                </div>
            </aside>

            <section className={`relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-white p-6 sm:p-10 lg:h-[100dvh] lg:w-[52%] lg:p-12 ${scrollFormOnDesktop ? 'lg:justify-start lg:overflow-y-auto lg:overscroll-contain' : ''}`}>
                <div className="absolute inset-x-6 top-5 flex items-center gap-3 rounded-2xl border border-sky-100 bg-white/90 p-3 shadow-sm lg:hidden">
                    <img alt="" className="h-10 w-10 rounded-xl border border-sky-100 bg-white object-contain p-1" src="/images/pustaka-cendikia-logo.jpeg" />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-sky-950">Pustaka Cendikia</p>
                        <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-sky-700">E-Library SMKN 1 Gunung Putri</p>
                    </div>
                    <span aria-hidden="true" className="ml-auto h-2 w-2 shrink-0 rounded-full bg-sky-500 shadow-[0_0_0_4px_rgb(224_242_254)]" />
                </div>
                <div className="mx-auto my-auto w-full max-w-md py-7">
                    <Link className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-sky-800 transition hover:bg-sky-50 hover:text-sky-950 focus-visible:outline-sky-700" href="/">
                        <AuthIcon name="back" className="h-4 w-4" />
                        Kembali ke beranda
                    </Link>
                    {children}
                </div>
            </section>
        </main>
    );
}
