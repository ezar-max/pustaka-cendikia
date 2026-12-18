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
            <aside
                className="auth-left-panel relative hidden w-full shrink-0 flex-col overflow-hidden border-b border-sky-100 bg-slate-950 px-6 pb-8 pt-0 lg:flex lg:w-[48%] lg:border-b-0 lg:border-r lg:px-12 lg:pb-10 sm:px-10 sm:pb-10"
                style={{
                    backgroundImage: "linear-gradient(135deg, rgb(8 47 73 / 48%), rgb(2 6 23 / 76%)), radial-gradient(circle at 1px 1px, rgb(255 255 255 / 9%) 1px, transparent 0), url('/images/hero-library.webp')",
                    backgroundPosition: 'center, 0 0, center',
                    backgroundRepeat: 'no-repeat, repeat, no-repeat',
                    backgroundSize: 'auto, 26px 26px, cover',
                }}
            >
                <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full border border-white/15" />
                <div aria-hidden="true" className="pointer-events-none absolute bottom-20 right-12 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" />
                <div className="relative mx-auto flex w-full max-w-lg flex-1 flex-col py-8 sm:py-10">
                    <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/40 bg-white p-1 shadow-lg shadow-slate-950/20">
                            <img alt="" className="h-full w-full object-contain" height={360} src="/images/pustaka-cendikia-logo-360.webp" width={360} />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-white">Pustaka Cendikia</p>
                            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-sky-100/80">Perpustakaan Digital · SMKN 1 Gunung Putri</p>
                        </div>
                    </div>

                    <div className="my-auto py-12">
                        <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-sky-50 backdrop-blur-sm">
                            <AuthIcon name="library" className="h-4 w-4" />
                            Gerbang pengetahuan sekolah
                        </p>
                        <h2 className="mt-5 max-w-xl font-serif text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                            Temukan dunia baru di setiap halaman.
                        </h2>
                        <p className="mt-6 max-w-md text-base leading-7 text-slate-100/85 sm:text-lg">
                            Jelajahi koleksi digital dan lanjutkan langkah belajarmu bersama Pustaka Cendikia.
                        </p>
                        <div className="mt-8 grid gap-3 sm:grid-cols-2">
                            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/35 p-3.5 text-sm font-medium text-white backdrop-blur-md">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-cyan-200">
                                    <AuthIcon name="book" className="h-4 w-4" />
                                </span>
                                Koleksi ebook sekolah
                            </div>
                            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/35 p-3.5 text-sm font-medium text-white backdrop-blur-md">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-cyan-200">
                                    <AuthIcon name="check" className="h-4 w-4" />
                                </span>
                                Progres baca tersimpan
                            </div>
                        </div>
                    </div>

                    <p className="text-xs font-medium tracking-wide text-slate-200/75">Membaca membuka banyak kemungkinan.</p>
                </div>
            </aside>

            <section className={`relative flex h-[100dvh] w-full flex-col justify-between overflow-x-hidden overflow-y-auto overscroll-contain bg-gradient-to-br from-sky-50 via-white to-white p-6 sm:p-10 lg:h-[100dvh] lg:w-[52%] lg:p-12 ${scrollFormOnDesktop ? 'lg:justify-start lg:overflow-y-auto' : ''}`}>
                <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-24 hidden h-72 w-72 rounded-full bg-sky-200/40 blur-3xl lg:block" />
                <div className="absolute inset-x-6 top-5 flex items-center gap-3 rounded-2xl border border-sky-100 bg-white/90 p-3 shadow-sm backdrop-blur-md lg:hidden">
                    <img alt="" className="h-10 w-10 rounded-xl border border-sky-100 bg-white object-contain p-1" height={360} src="/images/pustaka-cendikia-logo-360.webp" width={360} />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-sky-950">Pustaka Cendikia</p>
                        <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-sky-700">E-Library SMKN 1 Gunung Putri</p>
                    </div>
                    <span aria-hidden="true" className="ml-auto h-2 w-2 shrink-0 rounded-full bg-sky-500 shadow-[0_0_0_4px_rgb(224_242_254)]" />
                </div>
                <div className="relative z-10 mx-auto my-auto w-full max-w-md py-7">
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
