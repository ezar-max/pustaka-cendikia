import { Head, router } from '@inertiajs/react';
import type { ReactElement } from 'react';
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
        category: number | null;
        type: string;
    };
};

export default function BookCatalogIndex({ books, categories, filters }: BookCatalogProps): ReactElement {
    const applyFilters = (changes: Partial<BookCatalogProps['filters']>): void => {
        router.get(
            '/koleksi',
            { ...filters, ...changes },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Koleksi Buku" />
            <UserLayout>
                <main className="mx-auto max-w-7xl">
                    <header>
                        <p className="text-sm font-semibold text-sky-800">Jelajahi koleksi</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Semua Koleksi Buku</h1>
                        <p className="mt-2 text-sm text-slate-600">Temukan buku fisik dan ebook yang tersedia di perpustakaan.</p>
                    </header>
                    <GlassCard className="mt-6">
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <p className="text-sm font-semibold text-slate-700">Filter koleksi buku</p>
                            <label className="sr-only" htmlFor="book-type">
                                Jenis buku
                            </label>
                            <select
                                className="min-h-11 rounded-xl border border-sky-200 bg-white/80 px-4 text-slate-700 md:min-w-48"
                                id="book-type"
                                onChange={(event) => applyFilters({ type: event.target.value })}
                                value={filters.type}
                            >
                                <option value="">Semua jenis</option>
                                <option value="fisik">Buku fisik</option>
                                <option value="ebook">Ebook</option>
                            </select>
                        </div>
                        <div className="mt-5">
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
