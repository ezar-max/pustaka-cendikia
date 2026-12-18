import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import Modal from '../../../Components/Modal';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import StatusBadge from '../../../Components/StatusBadge';
import AdminLayout from '../../../Layouts/AdminLayout';

type AdminBookRow = {
    id: number;
    title: string;
    author: string;
    category: string;
    type: 'ebook' | 'fisik';
    stockAvailable: number | null;
    coverUrl?: string | null;
    isActive: boolean;
};

type AdminBooksProps = {
    books: { data: AdminBookRow[]; links: PaginationLink[] };
    categories: { id: number; name: string }[];
    filters: { q: string; category: number | null; type: string };
};

export default function AdminBooksIndex({ books, categories, filters }: AdminBooksProps): ReactElement {
    const [search, setSearch] = useState(filters.q);
    const [bookToDeactivate, setBookToDeactivate] = useState<AdminBookRow | null>(null);
    const [bookToDelete, setBookToDelete] = useState<AdminBookRow | null>(null);
    const hasActiveFilter = Boolean(filters.q || filters.category || filters.type);

    const searchBooks = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        router.get(
            '/admin/buku',
            { ...filters, q: search },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const confirmDeactivate = (): void => {
        if (!bookToDeactivate) {
            return;
        }

        router.post(`/admin/buku/${bookToDeactivate.id}/nonaktifkan`, {}, {
            preserveScroll: true,
            onFinish: () => setBookToDeactivate(null),
        });
    };

    const confirmDelete = (): void => {
        if (!bookToDelete) {
            return;
        }

        router.delete(`/admin/buku/${bookToDelete.id}`, {
            preserveScroll: true,
            onFinish: () => setBookToDelete(null),
        });
    };

    const columns: DataTableColumn<AdminBookRow>[] = [
        {
            key: 'title',
            label: 'Buku',
            render: (book) => (
                <div className="flex items-center gap-3.5 text-left">
                    {book.coverUrl ? (
                        <img
                            alt={`Sampul ${book.title}`}
                            className="h-12 w-9 shrink-0 rounded-lg border border-slate-200 object-cover"
                            src={book.coverUrl}
                        />
                    ) : (
                        <div className="flex h-12 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                            {book.title.slice(0, 2).toUpperCase()}
                        </div>
                    )}
                    <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{book.title}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">{book.author}</p>
                    </div>
                </div>
            ),
        },
        {
            key: 'category',
            label: 'Kategori',
            render: (book) => <span className="text-slate-600">{book.category}</span>,
        },
        {
            key: 'type',
            label: 'Jenis',
            render: (book) => <span className="text-slate-600">{book.type === 'fisik' ? 'Buku fisik' : 'Ebook'}</span>,
        },
        {
            key: 'stockAvailable',
            label: 'Stok',
            render: (book) => <span className="text-slate-600">{book.type === 'fisik' ? `${book.stockAvailable ?? 0} tersedia` : '—'}</span>,
        },
        {
            key: 'isActive',
            label: 'Status',
            render: (book) => <StatusBadge status={book.isActive ? 'aktif' : 'nonaktif'} />,
        },
        {
            key: 'id',
            label: 'Tindakan',
            align: 'right',
            render: (book) => (
                <div className="inline-flex flex-wrap items-center justify-end gap-2">
                    <Link
                        className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                        href={`/admin/buku/${book.id}/ubah`}
                    >
                        Ubah
                    </Link>
                    {book.isActive && (
                        <button
                            className="inline-flex min-h-9 items-center rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                            onClick={() => setBookToDeactivate(book)}
                            type="button"
                        >
                            Nonaktifkan
                        </button>
                    )}
                    <button
                        className="inline-flex min-h-9 items-center rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                        onClick={() => setBookToDelete(book)}
                        type="button"
                    >
                        Hapus
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Kelola buku" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        actions={
                            <Link
                                className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900"
                                href="/admin/buku/tambah"
                            >
                                Tambah buku
                            </Link>
                        }
                        description="Kelola ebook dan buku fisik, metadata, berkas digital, serta stok."
                        eyebrow="Koleksi perpustakaan"
                        title="Kelola buku"
                    />

                    <form
                        className="glass-card mt-6 grid gap-3 md:grid-cols-[minmax(0,1fr)_12rem_10rem_auto]"
                        onSubmit={searchBooks}
                    >
                        <label className="sr-only" htmlFor="admin-book-search">
                            Cari buku
                        </label>
                        <input
                            className="control-surface min-h-11"
                            id="admin-book-search"
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari judul buku atau nama penulis..."
                            value={search}
                        />
                        <select
                            aria-label="Filter kategori"
                            className="control-surface min-h-11"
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
                        <select
                            aria-label="Filter jenis buku"
                            className="control-surface min-h-11"
                            onChange={(event) => router.get('/admin/buku', { ...filters, type: event.target.value }, { preserveState: true, replace: true })}
                            value={filters.type}
                        >
                            <option value="">Semua jenis</option>
                            <option value="ebook">Ebook</option>
                            <option value="fisik">Buku fisik</option>
                        </select>
                        <div className="flex items-center gap-2">
                            <button
                                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900 md:flex-none"
                                type="submit"
                            >
                                Cari
                            </button>
                            {hasActiveFilter && (
                                <Link
                                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                    href="/admin/buku"
                                >
                                    Reset
                                </Link>
                            )}
                        </div>
                    </form>

                    <div className="mt-5">
                        <DataTable
                            columns={columns}
                            emptyMessage="Coba ubah kata kunci pencarian atau tambahkan koleksi buku baru."
                            emptyTitle="Belum ada buku yang cocok"
                            rows={books.data}
                        />
                    </div>
                    <div className="mt-6">
                        <Pagination links={books.links} />
                    </div>
                </main>
            </AdminLayout>

            <Modal
                description="Buku yang dinonaktifkan tidak akan muncul di katalog anggota. Progres baca lama tetap tersimpan."
                onClose={() => setBookToDeactivate(null)}
                open={Boolean(bookToDeactivate)}
                title="Nonaktifkan buku?"
            >
                <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    Judul: <strong className="font-semibold text-slate-900">{bookToDeactivate?.title}</strong>
                </p>
                <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                    <button
                        className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        onClick={() => setBookToDeactivate(null)}
                        type="button"
                    >
                        Batal
                    </button>
                    <button
                        className="inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white transition hover:bg-rose-800"
                        onClick={confirmDeactivate}
                        type="button"
                    >
                        Ya, nonaktifkan
                    </button>
                </div>
            </Modal>
            <Modal
                description="Buku akan diarsipkan dari koleksi dan tidak tampil lagi di katalog. Riwayat yang tersimpan tetap dipertahankan."
                onClose={() => setBookToDelete(null)}
                open={Boolean(bookToDelete)}
                title="Hapus ebook?"
            >
                <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    Judul: <strong className="font-semibold text-slate-900">{bookToDelete?.title}</strong>
                </p>
                <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                    <button
                        className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        onClick={() => setBookToDelete(null)}
                        type="button"
                    >
                        Batal
                    </button>
                    <button
                        className="inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white transition hover:bg-rose-800"
                        onClick={confirmDelete}
                        type="button"
                    >
                        Ya, hapus buku
                    </button>
                </div>
            </Modal>
        </>
    );
}
