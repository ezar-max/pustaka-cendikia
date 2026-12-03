import { Head, router, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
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

    const columns: DataTableColumn<CategoryRow>[] = [
        { key: 'name', label: 'Nama kategori' },
        { key: 'description', label: 'Deskripsi', render: (category) => category.description || '—' },
        { key: 'books_count', label: 'Jumlah buku' },
        {
            key: 'id',
            label: 'Tindakan',
            render: (category) => (
                <div className="flex flex-wrap gap-3">
                    <button
                        className="font-semibold text-sky-800 underline-offset-4 hover:underline"
                        onClick={() => {
                            setEditingCategoryId(category.id);
                            form.setData({ name: category.name, description: category.description ?? '' });
                        }}
                        type="button"
                    >
                        Ubah
                    </button>
                    <button
                        className="font-semibold text-red-700 underline-offset-4 hover:underline"
                        onClick={() => router.delete(`/admin/kategori/${category.id}`)}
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
                    <p className="text-sm font-semibold text-sky-800">Klasifikasi koleksi</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Kelola kategori</h1>
                    <form className="glass-card mt-6 grid gap-4 md:grid-cols-2" onSubmit={submit}>
                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-slate-800" htmlFor="category-name">
                                Nama kategori
                            </label>
                            <input
                                className="min-h-12 w-full rounded-xl border border-sky-200 bg-white/80 px-4"
                                id="category-name"
                                onChange={(event) => form.setData('name', event.target.value)}
                                required
                                value={form.data.name}
                            />
                            {form.errors.name && <p className="text-sm text-red-700">{form.errors.name}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-slate-800" htmlFor="category-description">
                                Deskripsi
                            </label>
                            <input
                                className="min-h-12 w-full rounded-xl border border-sky-200 bg-white/80 px-4"
                                id="category-description"
                                onChange={(event) => form.setData('description', event.target.value)}
                                value={form.data.description}
                            />
                            {form.errors.description && <p className="text-sm text-red-700">{form.errors.description}</p>}
                        </div>
                        <div className="flex flex-wrap gap-3 md:col-span-2">
                            <button
                                className="min-h-11 rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900"
                                disabled={form.processing}
                                type="submit"
                            >
                                {editingCategoryId ? 'Simpan perubahan' : 'Tambah kategori'}
                            </button>
                            {editingCategoryId && (
                                <button
                                    className="min-h-11 rounded-xl border border-sky-200 bg-white/70 px-5 font-semibold text-sky-900"
                                    onClick={() => {
                                        form.reset();
                                        setEditingCategoryId(null);
                                    }}
                                    type="button"
                                >
                                    Batal ubah
                                </button>
                            )}
                        </div>
                    </form>
                    {props.errors.category && <p className="mt-4 text-sm text-red-700">{props.errors.category}</p>}
                    <div className="mt-5">
                        <DataTable columns={columns} emptyMessage="Belum ada kategori." rows={categories} />
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
