import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type AdminBookRow = {
    id: number;
    title: string;
    author: string;
    category: string;
    type: 'fisik' | 'ebook';
    stockTotal: number | null;
    stockAvailable: number | null;
    isActive: boolean;
};

type AdminBooksProps = {
    books: { data: AdminBookRow[]; links: PaginationLink[] };
    categories: { id: number; name: string }[];
    filters: { q: string; category: number | null; type: string };
};

export default function AdminBooksIndex({ books, categories, filters }: AdminBooksProps): ReactElement {
    const [search, setSearch] = useState(filters.q);

    const searchBooks = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        router.get(
            '/admin/buku',
            { ...filters, q: search },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const columns: DataTableColumn<AdminBookRow>[] = [
        { key: 'title', label: 'Judul buku' },
        { key: 'author', label: 'Penulis' },
        { key: 'category', label: 'Kategori' },
        { key: 'type', label: 'Jenis', render: (book) => (book.type === 'fisik' ? 'Buku fisik' : 'Ebook') },
        {
            key: 'stockAvailable',
            label: 'Stok',
            render: (book) => (book.type === 'fisik' ? `${book.stockAvailable} dari ${book.stockTotal}` : 'Ebook'),
        },
        {
            key: 'isActive',
            label: 'Status',
            render: (book) => (book.isActive ? 'Aktif' : 'Nonaktif'),
        },
        {
            key: 'id',
            label: 'Tindakan',
            render: (book) => (
                <div className="flex flex-wrap gap-2">
                    <Link className="font-semibold text-sky-800 underline-offset-4 hover:underline" href={`/admin/buku/${book.id}/ubah`}>
                        Ubah
                    </Link>
                    {book.isActive && (
                        <button
                            className="font-semibold text-red-700 underline-offset-4 hover:underline"
                            onClick={() => router.post(`/admin/buku/${book.id}/nonaktifkan`)}
                            type="button"
                        >
                            Nonaktifkan
                        </button>
                    )}
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Kelola buku" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <header className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-sky-800">Koleksi perpustakaan</p>
                            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Kelola buku</h1>
                        </div>
                        <Link className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900" href="/admin/buku/tambah">
                            Tambah buku
                        </Link>
                    </header>
                    <form className="glass-card mt-6 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={searchBooks}>
                        <label className="sr-only" htmlFor="admin-book-search">
                            Cari buku
                        </label>
                        <input
                            className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4"
                            id="admin-book-search"
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari judul atau penulis"
                            value={search}
                        />
                        <select
                            aria-label="Filter jenis buku"
                            className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4"
                            onChange={(event) =>
                                router.get('/admin/buku', { ...filters, type: event.target.value }, { preserveState: true, replace: true })
                            }
                            value={filters.type}
                        >
                            <option value="">Semua jenis</option>
                            <option value="fisik">Buku fisik</option>
                            <option value="ebook">Ebook</option>
                        </select>
                        <select
                            aria-label="Filter kategori"
                            className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4"
                            onChange={(event) =>
                                router.get('/admin/buku', { ...filters, category: event.target.value }, { preserveState: true, replace: true })
                            }
                            value={filters.category ?? ''}
                        >
                            <option value="">Semua kategori</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                        <button className="min-h-12 rounded-xl bg-sky-800 px-6 font-semibold text-white hover:bg-sky-900" type="submit">
                            Cari
                        </button>
                    </form>
                    <div className="mt-5">
                        <DataTable columns={columns} emptyMessage="Belum ada buku yang cocok." rows={books.data} />
                    </div>
                    <div className="mt-6">
                        <Pagination links={books.links} />
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
