import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useEffect, useState } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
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
    type: 'ebook' | 'fisik';
    publisher: string | null;
    year: number | null;
    isbn: string | null;
    description: string | null;
    pageCount: number | null;
    stockTotal: number | null;
    stockAvailable: number | null;
    shelfLocation: string | null;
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
        type: book?.type ?? 'ebook',
        title: book?.title ?? '',
        author: book?.author ?? '',
        publisher: book?.publisher ?? '',
        year: book?.year ?? '',
        isbn: book?.isbn ?? '',
        description: book?.description ?? '',
        file: null as File | null,
        cover: null as File | null,
        page_count: book?.pageCount ?? '',
        stock_total: book?.stockTotal ?? '',
        shelf_location: book?.shelfLocation ?? '',
    });

    const [coverPreview, setCoverPreview] = useState<string | null>(book?.coverUrl ?? null);

    useEffect(() => {
        if (!form.data.cover) {
            setCoverPreview(book?.coverUrl ?? null);
            return;
        }

        const objectUrl = URL.createObjectURL(form.data.cover);
        setCoverPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [form.data.cover, book?.coverUrl]);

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
                <main className="mx-auto max-w-6xl">
                    <AdminPageHeader
                        backHref="/admin/buku"
                        backLabel="Kembali ke daftar buku"
                        description={
                            book
                                ? 'Perbarui data koleksi dan informasi ketersediaan buku.'
                                : 'Lengkapi metadata untuk menambahkan ebook atau buku fisik.'
                        }
                        eyebrow="Koleksi perpustakaan"
                        title={book ? 'Ubah data buku' : 'Tambah buku baru'}
                    />

                    {categories.length === 0 && (
                        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-900">
                            Belum ada kategori tersedia. Tambahkan minimal satu kategori di menu{' '}
                            <Link className="font-semibold underline underline-offset-4" href="/admin/kategori">
                                Kelola kategori
                            </Link>{' '}
                            sebelum menambahkan buku.
                        </div>
                    )}

                    <form className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" onSubmit={submit}>
                        <div className="space-y-6">
                            <section className="glass-card space-y-5 p-6">
                                <div className="border-b border-slate-100 pb-3">
                                    <h2 className="text-base font-semibold text-slate-900">Informasi utama</h2>
                                    <p className="mt-0.5 text-xs text-slate-500">Identitas buku yang tampil pada katalog anggota.</p>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-medium text-slate-700" htmlFor="category_id">
                                            Kategori
                                        </label>
                                        <select
                                            className="control-surface min-h-11"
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
                                        {form.errors.category_id && <p className="text-xs font-medium text-rose-700">{form.errors.category_id}</p>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-medium text-slate-700" htmlFor="type">
                                            Jenis buku
                                        </label>
                                        <select
                                            className="control-surface min-h-11"
                                            disabled={Boolean(book)}
                                            id="type"
                                            onChange={(event) => form.setData('type', event.target.value as 'ebook' | 'fisik')}
                                            value={form.data.type}
                                        >
                                            <option value="ebook">Ebook</option>
                                            <option value="fisik">Buku fisik</option>
                                        </select>
                                        {book && <p className="text-xs text-slate-500">Jenis buku tidak dapat diubah setelah dibuat.</p>}
                                        {form.errors.type && <p className="text-xs font-medium text-rose-700">{form.errors.type}</p>}
                                    </div>
                                </div>

                                <FormField
                                    error={form.errors.title}
                                    id="title"
                                    label="Judul buku"
                                    onChange={(event) => form.setData('title', event.target.value)}
                                    placeholder="Contoh: Bumi Manusia"
                                    required
                                    value={form.data.title}
                                />

                                <FormField
                                    error={form.errors.author}
                                    id="author"
                                    label="Penulis"
                                    onChange={(event) => form.setData('author', event.target.value)}
                                    placeholder="Nama lengkap penulis"
                                    required
                                    value={form.data.author}
                                />

                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-slate-700" htmlFor="description">
                                        Deskripsi / sinopsis
                                    </label>
                                    <textarea
                                        className="control-surface min-h-32 py-3"
                                        id="description"
                                        onChange={(event) => form.setData('description', event.target.value)}
                                        placeholder="Ringkasan singkat isi buku agar anggota mudah memilih..."
                                        value={form.data.description}
                                    />
                                    {form.errors.description && <p className="text-xs font-medium text-rose-700">{form.errors.description}</p>}
                                </div>

                            </section>

                            <section className="glass-card space-y-5 p-6">
                                <div className="border-b border-slate-100 pb-3">
                                    <h2 className="text-base font-semibold text-slate-900">Detail penerbitan</h2>
                                    <p className="mt-0.5 text-xs text-slate-500">Metadata bibliografi opsional untuk pencarian dan katalog.</p>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-3">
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
                                    <FormField
                                        error={form.errors.isbn}
                                        id="isbn"
                                        label="ISBN"
                                        onChange={(event) => form.setData('isbn', event.target.value)}
                                        value={form.data.isbn}
                                    />
                                </div>
                            </section>

                            {form.data.type === 'ebook' ? (
                                <section className="glass-card space-y-5 p-6">
                                    <div className="border-b border-slate-100 pb-3">
                                        <h2 className="text-base font-semibold text-slate-900">Berkas buku digital</h2>
                                        <p className="mt-0.5 text-xs text-slate-500">Unggah berkas PDF yang akan disajikan melalui pembaca internal aman.</p>
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_12rem]">
                                        <div className="space-y-1.5">
                                            <label className="block text-sm font-medium text-slate-700" htmlFor="file">
                                                File ebook (PDF)
                                            </label>
                                            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
                                                <input
                                                    accept="application/pdf,.pdf"
                                                    className="block w-full text-sm text-slate-600 file:mr-4 file:min-h-9 file:cursor-pointer file:rounded-lg file:border file:border-slate-200 file:bg-white file:px-3.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-50"
                                                    id="file"
                                                    onChange={(event) => form.setData('file', event.target.files?.[0] ?? null)}
                                                    required={!book?.hasFile}
                                                    type="file"
                                                />
                                                {book?.hasFile && !form.data.file && (
                                                    <p className="mt-2 text-xs font-medium text-sky-700">
                                                        Berkas PDF saat ini sudah tersimpan. Unggah file baru untuk mengganti.
                                                    </p>
                                                )}
                                                <p className="mt-2 text-xs text-slate-500">PDF maksimal 20 MB. Halaman akan dibuat otomatis setelah disimpan.</p>
                                            </div>
                                            {form.errors.file && <p className="text-xs font-medium text-rose-700">{form.errors.file}</p>}
                                        </div>
                                        <div className="space-y-1.5">
                                            <p className="block text-sm font-medium text-slate-700">Jumlah halaman</p>
                                            <p className="min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
                                                {book?.pageCount ? `${book.pageCount} halaman saat ini` : 'Dihitung otomatis dari PDF'}
                                            </p>
                                        </div>
                                    </div>
                                </section>
                            ) : (
                                <section className="glass-card space-y-5 p-6">
                                    <div className="border-b border-slate-100 pb-3">
                                        <h2 className="text-base font-semibold text-slate-900">Ketersediaan buku fisik</h2>
                                        <p className="mt-0.5 text-xs text-slate-500">Stok tersedia akan mengikuti jumlah yang sedang dipinjam.</p>
                                    </div>
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            error={form.errors.stock_total}
                                            id="stock_total"
                                            label="Jumlah eksemplar"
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
                                            placeholder="Contoh: A-01"
                                            required
                                            value={form.data.shelf_location}
                                        />
                                    </div>
                                    {book && (
                                        <p className="text-sm text-slate-600">
                                            Saat ini tersedia {book.stockAvailable ?? 0} dari {book.stockTotal ?? 0} eksemplar.
                                        </p>
                                    )}
                                </section>
                            )}
                        </div>

                        <aside className="space-y-5 lg:sticky lg:top-8">
                            <section className="glass-card space-y-4 p-5">
                                <div className="border-b border-slate-100 pb-3">
                                    <h2 className="text-sm font-semibold text-slate-900">Sampul buku</h2>
                                    <p className="mt-0.5 text-xs text-slate-500">Rasio ideal 3:4 (JPG, PNG, atau WEBP).</p>
                                </div>

                                <div className="mx-auto aspect-[3/4] w-44 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                    {coverPreview ? (
                                        <img
                                            alt={`Pratinjau sampul ${form.data.title || 'buku'}`}
                                            className="h-full w-full object-cover"
                                            src={coverPreview}
                                        />
                                    ) : (
                                        <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pratinjau</p>
                                            <p className="mt-2 line-clamp-3 text-sm font-semibold text-slate-600">
                                                {form.data.title || 'Belum ada sampul'}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="sr-only" htmlFor="cover">
                                        Pilih gambar sampul
                                    </label>
                                    <input
                                        accept="image/jpeg,image/png,image/webp"
                                        className="block w-full text-xs text-slate-600 file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-xl file:border file:border-slate-200 file:bg-white file:px-3.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-50"
                                        id="cover"
                                        onChange={(event) => form.setData('cover', event.target.files?.[0] ?? null)}
                                        type="file"
                                    />
                                    {form.errors.cover && <p className="text-xs font-medium text-rose-700">{form.errors.cover}</p>}
                                </div>
                            </section>

                            <section className="glass-card space-y-3 p-5">
                                <button
                                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900 disabled:opacity-50"
                                    disabled={form.processing || categories.length === 0}
                                    type="submit"
                                >
                                    {form.processing ? 'Menyimpan...' : book ? 'Simpan perubahan' : 'Simpan buku'}
                                </button>
                                <Link
                                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                    href="/admin/buku"
                                >
                                    Batal
                                </Link>
                            </section>
                        </aside>
                    </form>
                </main>
            </AdminLayout>
        </>
    );
}
