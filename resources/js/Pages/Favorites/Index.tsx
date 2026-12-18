import { Head } from '@inertiajs/react';
import type { ReactElement } from 'react';
import BookCard, { type BookSummary } from '../../Components/BookCard';
import Pagination, { type PaginationLink } from '../../Components/Pagination';
import UserLayout from '../../Layouts/UserLayout';

type FavoritesProps = {
    books: { data: BookSummary[]; links: PaginationLink[] };
};

export default function FavoritesIndex({ books }: FavoritesProps): ReactElement {
    return (
        <>
            <Head title="Buku favorit" />
            <UserLayout>
                <main className="mx-auto max-w-7xl">
                    <header>
                        <p className="text-sm font-semibold text-sky-800">Pustaka Cendikia · Perpustakaan Digital</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Buku favorit</h1>
                    </header>
                    {books.data.length > 0 ? (
                        <>
                            <div className="mt-6 grid grid-cols-2 items-stretch gap-4 md:grid-cols-4 xl:grid-cols-5">
                                {books.data.map((book) => <BookCard book={book} key={book.id} readHref={`/baca/${book.id}`} />)}
                            </div>
                            <div className="mt-6"><Pagination links={books.links} /></div>
                        </>
                    ) : (
                        <div className="glass-card mt-6 py-12 text-center">
                            <h2 className="font-semibold text-slate-900">Belum ada buku favorit</h2>
                            <p className="mt-2 text-sm text-slate-600">Simpan buku dari halaman detail untuk menemukannya kembali di sini.</p>
                        </div>
                    )}
                </main>
            </UserLayout>
        </>
    );
}
