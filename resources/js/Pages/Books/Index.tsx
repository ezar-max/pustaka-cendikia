import { Head, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import BookCard, { type BookSummary } from '../../Components/BookCard';
import CategoryTabs, { type CategoryTab } from '../../Components/CategoryTabs';
import Pagination, { type PaginationLink } from '../../Components/Pagination';
import GlassCard from '../../Components/GlassCard';
import UserLayout from '../../Layouts/UserLayout';

type BookCatalogProps = {
    books: {
        data: BookSummary[];
        links: PaginationLink[];
        total: number;
    };
    categories: CategoryTab[];
    filters: {
        q: string;
        author: string;
        category: number | null;
        sort: string;
        type: string;
    };
};

export default function BookCatalogIndex({ books, categories, filters }: BookCatalogProps): ReactElement {
    const [search, setSearch] = useState(filters.q);
    const [author, setAuthor] = useState(filters.author);

    const applyFilters = (changes: Partial<BookCatalogProps['filters']>): void => {
        router.get(
            '/koleksi',
            { ...filters, ...changes },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const submitSearch = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        applyFilters({ q: search, author });
    };

    return (
        <>
            <Head title="Koleksi Buku" />
            <UserLayout>
                <main className="mx-auto max-w-7xl">
                    <header>
                        <p className="text-sm font-semibold text-sky-800">Pustaka Cendikia · Perpustakaan Digital</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Semua Koleksi Buku</h1>
                        <p className="mt-2 text-sm text-slate-600">Temukan ebook untuk dibaca dan buku fisik untuk dipinjam.</p>
                    </header>
                    <GlassCard className="mt-6">
                        <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_minmax(12rem,1fr)_12rem_12rem_auto]" onSubmit={submitSearch}>
                            <label className="sr-only" htmlFor="book-search">Cari judul atau penulis</label>
                            <input
                                className="control-surface min-h-11"
                                id="book-search"
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari judul atau kata kunci..."
                                value={search}
                            />
                            <label className="sr-only" htmlFor="book-author">Filter penulis</label>
                            <input
                                className="control-surface min-h-11"
                                id="book-author"
                                onChange={(event) => setAuthor(event.target.value)}
                                placeholder="Nama penulis"
                                value={author}
                            />
                            <label className="sr-only" htmlFor="book-sort">Urutkan koleksi</label>
                            <select
                                className="control-surface min-h-11"
                                id="book-sort"
                                onChange={(event) => applyFilters({ sort: event.target.value })}
                                value={filters.sort}
                            >
                                <option value="newest">Terbaru</option>
                                <option value="popular">Paling dibaca</option>
                                <option value="title">Judul A-Z</option>
                            </select>
                            <label className="sr-only" htmlFor="book-type">Jenis buku</label>
                            <select
                                className="control-surface min-h-11"
                                id="book-type"
                                onChange={(event) => applyFilters({ type: event.target.value })}
                                value={filters.type}
                            >
                                <option value="">Semua jenis</option>
                                <option value="ebook">Ebook</option>
                                <option value="fisik">Buku fisik</option>
                            </select>
                            <button className="min-h-11 rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white transition hover:bg-sky-900" type="submit">
                                Cari buku
                            </button>
                        </form>
                        <div className="mt-4">
                            <CategoryTabs
                                categories={[{ id: null, name: 'Semua kategori' }, ...categories]}
                                onSelect={(category) => applyFilters({ category })}
                                selected={filters.category}
                            />
                        </div>
                    </GlassCard>

                    <section className="mt-8">
                        <div className="mb-4 flex items-end justify-between gap-4">
                            <h2 className="text-xl font-bold text-slate-950">Daftar buku</h2>
                            <p className="text-sm text-slate-500">{books.total} judul tersedia</p>
                        </div>
                        {books.data.length > 0 ? (
                            <>
                                <div className="grid grid-cols-2 items-stretch gap-4 md:grid-cols-4 xl:grid-cols-5">
                                    {books.data.map((book) => (
                                        <BookCard book={book} key={book.id} readHref={book.type === 'ebook' ? `/baca/${book.id}` : null} />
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
