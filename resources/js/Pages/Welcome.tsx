import { Head } from '@inertiajs/react';
import type { ReactElement } from 'react';

const featuredBooks = [
    { title: 'Laut Bercerita', author: 'Leila S. Chudori', category: 'Fiksi', color: 'from-rose-100 via-orange-50 to-orange-200' },
    { title: 'Filosofi Teras', author: 'Henry Manampiring', category: 'Pengembangan Diri', color: 'from-emerald-100 via-white to-emerald-200' },
    { title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', category: 'Sastra', color: 'from-amber-100 via-yellow-50 to-amber-200' },
    { title: 'Atomic Habits', author: 'James Clear', category: 'Pengembangan Diri', color: 'from-slate-200 via-stone-50 to-slate-300' },
];

export default function Welcome(): ReactElement {
    return (
        <main className="mx-auto flex min-h-screen w-full max-w-[90rem] flex-col px-4 py-4 sm:px-8 sm:py-6 lg:px-12">
            <Head title="Beranda" />
            <header className="flex items-center justify-between gap-4 py-2">
                <a className="flex items-center gap-3 text-slate-950" href="/">
                    <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-800 text-white shadow-sm">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
                            <path d="M4 5.5v16M8 7h8m-8 4h8" />
                        </svg>
                    </span>
                    <span>
                        <span className="block text-sm font-bold tracking-tight sm:text-base">Pustaka Cendikia</span>
                        <span className="mt-0.5 block text-xs text-slate-500">Perpustakaan digital</span>
                    </span>
                </a>
                <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-3">
                    <a className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-700 transition hover:bg-white sm:px-4" href="/login">
                        Masuk
                    </a>
                    <a className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-900 sm:px-5" href="/register">
                        Daftar
                    </a>
                </nav>
            </header>

            <section className="relative isolate mt-5 grid min-h-[34rem] overflow-hidden rounded-[1.75rem] bg-[#173c36] px-6 py-10 text-white shadow-xl shadow-emerald-950/10 sm:px-10 sm:py-14 lg:mt-8 lg:min-h-[37rem] lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-16">
                <div aria-hidden="true" className="absolute -right-32 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full border border-white/10 bg-emerald-300/10" />
                <div aria-hidden="true" className="absolute bottom-[-18rem] right-[18%] -z-10 h-[34rem] w-[34rem] rounded-full border border-white/10" />
                <div className="max-w-2xl">
                    <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-300" />
                        Ruang baca untuk tumbuh bersama
                    </p>
                    <h1 className="mt-6 max-w-xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                        Temukan bacaan yang membuka <span className="text-emerald-200">kemungkinan baru.</span>
                    </h1>
                    <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                        Jelajahi koleksi buku fisik dan ebook, simpan bacaan favorit, lalu lanjutkan belajar dengan cara yang lebih mudah.
                    </p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <a className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-300 px-6 font-semibold text-emerald-950 transition hover:bg-emerald-200" href="/register">
                            Mulai membaca
                            <span aria-hidden="true" className="ml-2">→</span>
                        </a>
                        <a className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10" href="/login">
                            Masuk ke akun
                        </a>
                    </div>
                    <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
                        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="text-emerald-300">✓</span> Koleksi fisik dan digital</span>
                        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="text-emerald-300">✓</span> Peminjaman lebih praktis</span>
                    </div>
                </div>

                <div aria-label="Pratinjau pilihan buku" className="relative mx-auto mt-10 flex h-64 w-full max-w-md items-center justify-center sm:h-80 lg:mt-0 lg:h-[26rem]" role="img">
                    <div aria-hidden="true" className="absolute h-56 w-56 rounded-full bg-emerald-200/10 blur-2xl sm:h-72 sm:w-72" />
                    <div aria-hidden="true" className="absolute left-[8%] top-[20%] h-44 w-32 -rotate-12 rounded-2xl border border-white/15 bg-gradient-to-br from-amber-100 to-orange-300 p-4 shadow-2xl sm:h-56 sm:w-40">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-950/70">Pilihan pembaca</span>
                        <span className="absolute bottom-5 left-4 right-4 text-lg font-bold leading-tight text-orange-950 sm:text-xl">Laut Bercerita</span>
                    </div>
                    <div aria-hidden="true" className="absolute right-[8%] top-[12%] h-48 w-36 rotate-12 rounded-2xl border border-white/15 bg-gradient-to-br from-emerald-100 to-teal-300 p-4 shadow-2xl sm:h-60 sm:w-44">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-950/70">Jelajahi ide</span>
                        <span className="absolute bottom-5 left-4 right-4 text-lg font-bold leading-tight text-emerald-950 sm:text-xl">Filosofi Teras</span>
                    </div>
                    <div aria-hidden="true" className="absolute bottom-[5%] left-[28%] h-40 w-32 rotate-2 rounded-2xl border border-white/20 bg-gradient-to-br from-stone-100 to-slate-300 p-4 shadow-2xl sm:h-52 sm:w-40">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-700">Baca kapan saja</span>
                        <span className="absolute bottom-5 left-4 right-4 text-lg font-bold leading-tight text-slate-900 sm:text-xl">Koleksi pilihan</span>
                    </div>
                </div>
            </section>

            <section className="py-12 sm:py-16">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold text-sky-800">Mulai dari sini</p>
                        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Pilihan bacaan untukmu</h2>
                    </div>
                    <p className="max-w-md text-sm leading-6 text-slate-600">Cerita, gagasan, dan pengetahuan baru menunggu untuk ditemukan.</p>
                </div>
                <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                    {featuredBooks.map((book) => (
                        <article className="glass-card group min-w-0 p-3 transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-4" key={book.title}>
                            <div className={`relative flex aspect-[4/5] items-end overflow-hidden rounded-2xl bg-gradient-to-br p-4 sm:p-5 ${book.color}`}>
                                <span className="absolute right-4 top-4 h-10 w-10 rounded-full border border-white/60 bg-white/30" aria-hidden="true" />
                                <div className="relative">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-700/80">{book.category}</p>
                                    <h3 className="mt-2 text-lg font-bold leading-tight text-slate-900 sm:text-xl">{book.title}</h3>
                                    <p className="mt-2 text-xs text-slate-700">{book.author}</p>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
                <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white/80 p-5 sm:flex-row sm:px-7">
                    <div>
                        <h3 className="font-semibold text-slate-950">Siap menemukan bacaan berikutnya?</h3>
                        <p className="mt-1 text-sm text-slate-600">Buat akun untuk menjelajahi seluruh koleksi Pustaka Cendikia.</p>
                    </div>
                    <a className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white transition hover:bg-sky-900 sm:w-auto" href="/register">
                        Jelajahi koleksi
                    </a>
                </div>
            </section>

            <footer className="border-t border-slate-200 py-5 text-center text-sm text-slate-500">
                Pustaka Cendikia <span aria-hidden="true">·</span> Perpustakaan untuk semua
            </footer>
        </main>
    );
}
