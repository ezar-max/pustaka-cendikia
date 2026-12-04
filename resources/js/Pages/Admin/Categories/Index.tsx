import { Head, router, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import FormField from '../../../Components/FormField';
import Modal from '../../../Components/Modal';
import AdminLayout from '../../../Layouts/AdminLayout';

type CategoryRow = {
    id: number;
    name: string;
    description: string | null;
    books_count: number;
};

type CategoryPageProps = {
    categories: CategoryRow[];
    errors: Record<string, string>;
};

export default function AdminCategoriesIndex({ categories }: { categories: CategoryRow[] }): ReactElement {
    const { props } = usePage<CategoryPageProps>();
    const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
    const [categoryToDelete, setCategoryToDelete] = useState<CategoryRow | null>(null);
    const form = useForm({ name: '', description: '' });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        if (editingCategoryId) {
            form.put(`/admin/kategori/${editingCategoryId}`, {
                onSuccess: () => {
                    form.reset();
                    setEditingCategoryId(null);
                },
            });
            return;
        }

        form.post('/admin/kategori', { onSuccess: () => form.reset() });
    };

    const confirmDelete = (): void => {
        if (!categoryToDelete) {
            return;
        }

        router.delete(`/admin/kategori/${categoryToDelete.id}`, {
            preserveScroll: true,
            onFinish: () => setCategoryToDelete(null),
        });
    };

    const columns: DataTableColumn<CategoryRow>[] = [
        {
            key: 'name',
            label: 'Kategori',
            render: (category) => (
                <div className="text-left">
                    <p className="font-semibold text-slate-900">{category.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{category.description || 'Tanpa deskripsi'}</p>
                </div>
            ),
        },
        {
            key: 'books_count',
            label: 'Koleksi',
            render: (category) => (
                <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-200 tabular-nums">
                    {category.books_count} buku
                </span>
            ),
        },
        {
            key: 'id',
            label: 'Tindakan',
            align: 'right',
            render: (category) => (
                <div className="inline-flex flex-wrap items-center justify-end gap-2">
                    <button
                        className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                        onClick={() => {
                            setEditingCategoryId(category.id);
                            form.setData({ name: category.name, description: category.description ?? '' });
                        }}
                        type="button"
                    >
                        Ubah
                    </button>
                    <button
                        className="inline-flex min-h-9 items-center rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                        onClick={() => setCategoryToDelete(category)}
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
            <Head title="Kelola kategori" />
            <AdminLayout>
                <main className="mx-auto max-w-6xl">
                    <AdminPageHeader
                        description="Susun klasifikasi koleksi perpustakaan. Kategori yang masih dipakai buku tidak dapat dihapus."
                        eyebrow="Klasifikasi koleksi"
                        title="Kelola kategori"
                    />

                    {props.errors.category && (
                        <div
                            className="mt-5 rounded-xl border border-rose-200 border-l-4 border-l-rose-600 bg-white px-4 py-3 text-sm font-medium text-rose-800 shadow-xs"
                            role="alert"
                        >
                            {props.errors.category}
                        </div>
                    )}

                    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
                        <form className="glass-card space-y-4 p-6 lg:sticky lg:top-8" onSubmit={submit}>
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                <h2 className="text-base font-semibold text-slate-900">
                                    {editingCategoryId ? 'Ubah kategori' : 'Tambah kategori'}
                                </h2>
                                {editingCategoryId && (
                                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
                                        Mode edit
                                    </span>
                                )}
                            </div>

                            <FormField
                                error={form.errors.name}
                                id="category-name"
                                label="Nama kategori"
                                onChange={(event) => form.setData('name', event.target.value)}
                                placeholder="Contoh: Teknologi Informasi"
                                required
                                value={form.data.name}
                            />

                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-slate-700" htmlFor="category-description">
                                    Deskripsi singkat
                                </label>
                                <textarea
                                    className="control-surface min-h-24 py-2.5"
                                    id="category-description"
                                    onChange={(event) => form.setData('description', event.target.value)}
                                    placeholder="Opsional, jelaskan cakupan topik kategori ini..."
                                    value={form.data.description}
                                />
                                {form.errors.description && (
                                    <p className="text-xs font-medium text-rose-700">{form.errors.description}</p>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-2.5 pt-1">
                                <button
                                    className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900 disabled:opacity-50"
                                    disabled={form.processing}
                                    type="submit"
                                >
                                    {editingCategoryId ? 'Simpan perubahan' : 'Tambah kategori'}
                                </button>
                                {editingCategoryId && (
                                    <button
                                        className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                        onClick={() => {
                                            form.reset();
                                            setEditingCategoryId(null);
                                        }}
                                        type="button"
                                    >
                                        Batal
                                    </button>
                                )}
                            </div>
                        </form>

                        <div>
                            <DataTable
                                columns={columns}
                                emptyMessage="Tambahkan kategori pertama melalui formulir di samping."
                                emptyTitle="Belum ada kategori"
                                rows={categories}
                            />
                        </div>
                    </div>
                </main>
            </AdminLayout>

            <Modal
                description="Pastikan kategori ini tidak lagi digunakan oleh buku mana pun sebelum menghapus."
                onClose={() => setCategoryToDelete(null)}
                open={Boolean(categoryToDelete)}
                title="Hapus kategori?"
            >
                <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    Kategori: <strong className="font-semibold text-slate-900">{categoryToDelete?.name}</strong>
                </p>
                <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                    <button
                        className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        onClick={() => setCategoryToDelete(null)}
                        type="button"
                    >
                        Batal
                    </button>
                    <button
                        className="inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white transition hover:bg-rose-800"
                        onClick={confirmDelete}
                        type="button"
                    >
                        Ya, hapus
                    </button>
                </div>
            </Modal>
        </>
    );
}
