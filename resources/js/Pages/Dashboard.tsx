import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import BookCard, { type BookSummary } from '../Components/BookCard';
import UserLayout from '../Layouts/UserLayout';

type DashboardProps = {
    popularBooks: BookSummary[];
    totalBooks: number;
};

export default function Dashboard({ popularBooks, totalBooks }: DashboardProps): ReactElement {
    return (
        <>
            <Head title="Beranda" />
            <UserLayout>
                <main className="mx-auto max-w-7xl">
                    <section className="hero-banner rounded-3xl px-6 py-8 text-white shadow-xl shadow-sky-950/10 sm:px-10 sm:py-10">
                        <div aria-hidden="true" className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full border border-white/10 bg-sky-300/10" />
                        <p className="text-sm font-semibold text-white">Pustaka Cendikia</p>
                        <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Selamat datang di ruang baca digitalmu</h1>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-white sm:text-base">
                            Temukan bacaan baru, jelajahi koleksi perpustakaan, dan lanjutkan perjalanan membaca kapan saja.
                        </p>
                        <div className="mt-6 flex flex-wrap items-center gap-4">
                            <Link
                                className="inline-flex min-h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-sky-900 transition hover:bg-sky-50"
                                href="/koleksi"
                            >
                                Jelajahi koleksi buku
                            </Link>
                            <span className="text-sm font-medium text-white">{totalBooks} buku tersedia</span>
                        </div>
                    </section>

                    {popularBooks.length > 0 && (
                        <section className="mt-9">
                            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-sky-800">Pilihan untukmu</p>
                                    <h2 className="mt-1 text-xl font-bold text-slate-950">Buku populer</h2>
                                </div>
                                <Link className="text-sm font-semibold text-sky-800 transition hover:text-sky-950" href="/koleksi">
                                    Lihat semua buku
                                </Link>
                            </div>
                            <div className="grid grid-cols-2 items-stretch gap-4 md:grid-cols-4 xl:grid-cols-5">
                                {popularBooks.map((book) => (
                                    <BookCard book={book} key={book.id} />
                                ))}
                            </div>
                        </section>
                    )}
                </main>
            </UserLayout>
        </>
    );
}
