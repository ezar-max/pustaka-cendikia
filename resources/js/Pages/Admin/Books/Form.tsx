import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import FormField from '../../../Components/FormField';
import AdminLayout from '../../../Layouts/AdminLayout';

type CategoryOption = {
    id: number;
    name: string;
};

type BookFormData = {
    id: number;
    categoryId: number;
    title: string;
    author: string;
    type: 'fisik' | 'ebook';
    publisher: string | null;
    year: number | null;
    isbn: string | null;
    description: string | null;
    stockTotal: number | null;
    shelfLocation: string | null;
    pageCount: number | null;
    coverUrl: string | null;
    hasFile: boolean;
};

type BookFormProps = {
    book: BookFormData | null;
    categories: CategoryOption[];
};

export default function AdminBookForm({ book, categories }: BookFormProps): ReactElement {
    const form = useForm({
        category_id: book?.categoryId ?? '',
        type: book?.type ?? 'fisik',
        title: book?.title ?? '',
        author: book?.author ?? '',
        publisher: book?.publisher ?? '',
        year: book?.year ?? '',
        isbn: book?.isbn ?? '',
        description: book?.description ?? '',
        stock_total: book?.stockTotal ?? '',
        shelf_location: book?.shelfLocation ?? '',
        file: null as File | null,
        cover: null as File | null,
        page_count: book?.pageCount ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        if (book) {
            router.post(
                `/admin/buku/${book.id}`,
                { ...form.data, _method: 'put' },
                { forceFormData: true, onError: (errors) => form.setError(errors) },
            );
            return;
        }

        form.post('/admin/buku', { forceFormData: true });
    };

    return (
        <>
            <Head title={book ? 'Ubah buku' : 'Tambah buku'} />
            <AdminLayout>
                <main className="mx-auto max-w-3xl">
                    <Link className="text-sm font-semibold text-sky-800 hover:underline" href="/admin/buku">
                        Kembali ke daftar buku
                    </Link>
                    <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
                        {book ? 'Ubah data buku' : 'Tambah buku'}
                    </h1>
                    <form className="glass-card mt-6 space-y-5" onSubmit={submit}>
                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-slate-800" htmlFor="category_id">
                                Kategori
                            </label>
                            <select
                                className="min-h-12 w-full rounded-xl border border-sky-200 bg-white/80 px-4"
                                id="category_id"
                                onChange={(event) => form.setData('category_id', event.target.value)}
                                required
                                value={form.data.category_id}
                            >
                                <option value="">Pilih kategori</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                            {form.errors.category_id && <p className="text-sm text-red-700">{form.errors.category_id}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-slate-800" htmlFor="type">
                                Jenis buku
                            </label>
                            <select
                                className="min-h-12 w-full rounded-xl border border-sky-200 bg-white/80 px-4"
                                id="type"
                                onChange={(event) => form.setData('type', event.target.value as 'fisik' | 'ebook')}
                                value={form.data.type}
                            >
                                <option value="fisik">Buku fisik</option>
                                <option value="ebook">Ebook</option>
                            </select>
                            {form.errors.type && <p className="text-sm text-red-700">{form.errors.type}</p>}
                        </div>
                        <FormField
                            error={form.errors.title}
                            id="title"
                            label="Judul buku"
                            onChange={(event) => form.setData('title', event.target.value)}
                            required
                            value={form.data.title}
                        />
                        <FormField
                            error={form.errors.author}
                            id="author"
                            label="Penulis"
                            onChange={(event) => form.setData('author', event.target.value)}
                            required
                            value={form.data.author}
                        />
                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField
                                error={form.errors.publisher}
                                id="publisher"
                                label="Penerbit"
                                onChange={(event) => form.setData('publisher', event.target.value)}
                                value={form.data.publisher}
                            />
                            <FormField
                                error={form.errors.year}
                                id="year"
                                label="Tahun terbit"
                                max="2200"
                                min="1000"
                                onChange={(event) => form.setData('year', event.target.value)}
                                type="number"
                                value={form.data.year}
                            />
                        </div>
                        <FormField
                            error={form.errors.isbn}
                            id="isbn"
                            label="ISBN"
                            onChange={(event) => form.setData('isbn', event.target.value)}
                            value={form.data.isbn}
                        />
                        {form.data.type === 'fisik' ? (
                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField
                                    error={form.errors.stock_total}
                                    id="stock_total"
                                    label="Jumlah stok"
                                    min="0"
                                    onChange={(event) => form.setData('stock_total', event.target.value)}
                                    required
                                    type="number"
                                    value={form.data.stock_total}
                                />
                                <FormField
                                    error={form.errors.shelf_location}
                                    id="shelf_location"
                                    label="Lokasi rak"
                                    onChange={(event) => form.setData('shelf_location', event.target.value)}
                                    required
                                    value={form.data.shelf_location}
                                />
                            </div>
                        ) : (
                            <>
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-slate-800" htmlFor="file">
                                        File ebook PDF
                                    </label>
                                    {book?.hasFile && <p className="text-sm text-slate-600">File ebook saat ini sudah tersimpan.</p>}
                                    <input
                                        accept="application/pdf,.pdf"
                                        className="min-h-12 w-full rounded-xl border border-sky-200 bg-white/80 px-3 py-2 text-sm"
                                        id="file"
                                        onChange={(event) => form.setData('file', event.target.files?.[0] ?? null)}
                                        required={!book?.hasFile}
                                        type="file"
                                    />
                                    {form.errors.file && <p className="text-sm text-red-700">{form.errors.file}</p>}
                                </div>
                                <FormField
                                    error={form.errors.page_count}
                                    id="page_count"
                                    label="Jumlah halaman"
                                    min="1"
                                    onChange={(event) => form.setData('page_count', event.target.value)}
                                    type="number"
                                    value={form.data.page_count}
                                />
                            </>
                        )}
                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-slate-800" htmlFor="cover">
                                Sampul buku (JPG, PNG, atau WEBP)
                            </label>
                            <input
                                accept="image/jpeg,image/png,image/webp"
                                className="min-h-12 w-full rounded-xl border border-sky-200 bg-white/80 px-3 py-2 text-sm"
                                id="cover"
                                onChange={(event) => form.setData('cover', event.target.files?.[0] ?? null)}
                                type="file"
                            />
                            {form.errors.cover && <p className="text-sm text-red-700">{form.errors.cover}</p>}
                            {book?.coverUrl && (
                                <img alt={`Sampul buku ${book.title}`} className="mt-3 h-40 rounded-xl object-cover" src={book.coverUrl} />
                            )}
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-slate-800" htmlFor="description">
                                Deskripsi
                            </label>
                            <textarea
                                className="min-h-32 w-full rounded-xl border border-sky-200 bg-white/80 px-4 py-3"
                                id="description"
                                onChange={(event) => form.setData('description', event.target.value)}
                                value={form.data.description}
                            />
                            {form.errors.description && <p className="text-sm text-red-700">{form.errors.description}</p>}
                        </div>
                        <button
                            className="min-h-12 w-full rounded-xl bg-sky-800 px-6 font-semibold text-white hover:bg-sky-900 disabled:opacity-60"
                            disabled={form.processing || categories.length === 0}
                            type="submit"
                        >
                            {form.processing ? 'Menyimpan...' : 'Simpan buku'}
                        </button>
                        {categories.length === 0 && (
                            <p className="text-sm text-amber-800">Tambahkan kategori terlebih dahulu sebelum membuat buku.</p>
                        )}
                    </form>
                </main>
            </AdminLayout>
        </>
    );
}
