import { Head, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import BookCard, { type BookSummary } from '../Components/BookCard';
import CategoryTabs, { type CategoryTab } from '../Components/CategoryTabs';
import Pagination, { type PaginationLink } from '../Components/Pagination';
import GlassCard from '../Components/GlassCard';
import UserLayout from '../Layouts/UserLayout';

type DashboardProps = {
    books: {
        data: BookSummary[];
        links: PaginationLink[];
        total: number;
    };
    categories: CategoryTab[];
    popularBooks: BookSummary[];
    filters: {
        q: string;
        category: number | null;
        type: string;
    };
};

export default function Dashboard({ books, categories, popularBooks, filters }: DashboardProps): ReactElement {
    const [search, setSearch] = useState(filters.q);

    const applyFilters = (changes: Partial<DashboardProps['filters']>): void => {
        router.get(
            '/dashboard',
            { ...filters, ...changes },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const submitSearch = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        applyFilters({ q: search });
    };

    return (
        <>
            <Head title="Koleksi Buku" />
            <UserLayout>
                <main className="mx-auto max-w-7xl">
                    <header className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-sky-800">Jelajahi koleksi</p>
                            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Temukan bacaanmu</h1>
                        </div>
                    </header>
                    <GlassCard className="mt-6">
                        <form className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={submitSearch}>
                            <label className="sr-only" htmlFor="book-search">
                                Cari judul atau penulis
                            </label>
                            <input
                                className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4 outline-none focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
                                id="book-search"
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari judul atau penulis"
                                value={search}
                            />
                            <label className="sr-only" htmlFor="book-type">
                                Jenis buku
                            </label>
                            <select
                                className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4 text-slate-700"
                                id="book-type"
                                onChange={(event) => applyFilters({ type: event.target.value })}
                                value={filters.type}
                            >
                                <option value="">Semua jenis</option>
                                <option value="fisik">Buku fisik</option>
                                <option value="ebook">Ebook</option>
                            </select>
                            <button
                                className="min-h-12 rounded-xl bg-sky-800 px-6 font-semibold text-white hover:bg-sky-900"
                                type="submit"
                            >
                                Cari
                            </button>
                        </form>
                        <div className="mt-5">
                            <CategoryTabs
                                categories={[{ id: null, name: 'Semua kategori' }, ...categories]}
                                onSelect={(category) => applyFilters({ category })}
                                selected={filters.category}
                            />
                        </div>
                    </GlassCard>

                    {popularBooks.length > 0 && (
                        <section className="mt-8">
                            <div className="mb-4 flex items-end justify-between gap-4">
                                <div>
                                    <p className="text-sm font-semibold text-sky-800">Sering dibaca</p>
                                    <h2 className="mt-1 text-xl font-bold text-slate-950">Buku populer</h2>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 items-stretch gap-4 md:grid-cols-4 xl:grid-cols-5">
                                {popularBooks.map((book) => (
                                    <BookCard book={book} key={book.id} />
                                ))}
                            </div>
                        </section>
                    )}

                    <section className="mt-8 scroll-mt-24" id="koleksi">
                        <div className="mb-4 flex items-end justify-between gap-4">
                            <div>
                                <p className="text-sm font-semibold text-sky-800">Koleksi terbaru</p>
                                <h2 className="mt-1 text-xl font-bold text-slate-950">Semua buku</h2>
                            </div>
                            <p className="text-sm text-slate-500">{books.total} judul</p>
                        </div>
                        {books.data.length > 0 ? (
                            <>
                                <div className="grid grid-cols-2 items-stretch gap-4 md:grid-cols-4 xl:grid-cols-5">
                                    {books.data.map((book) => (
                                        <BookCard book={book} key={book.id} />
                                    ))}
                                </div>
                                <div className="mt-7">
                                    <Pagination links={books.links} />
                                </div>
                            </>
                        ) : (
                            <div className="glass-card py-14 text-center">
                                <h3 className="font-semibold text-slate-900">Buku tidak ditemukan</h3>
                                <p className="mt-2 text-sm text-slate-600">Coba ubah kata pencarian atau filter.</p>
                            </div>
                        )}
                    </section>
                </main>
            </UserLayout>
        </>
    );
}
