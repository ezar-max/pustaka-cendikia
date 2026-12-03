import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type AnnouncementRow = {
    id: number;
    title: string;
    body: string;
    publishedAt: string | null;
    creator: string;
};

type Props = {
    announcements: { data: AnnouncementRow[]; links: PaginationLink[] };
};

const dateValue = (value: string | null): string => value ? value.slice(0, 16) : '';

export default function AdminAnnouncementsIndex({ announcements }: Props): ReactElement {
    const [editingId, setEditingId] = useState<number | null>(null);
    const form = useForm({ title: '', body: '', published_at: '' });

    const edit = (announcement: AnnouncementRow): void => {
        setEditingId(announcement.id);
        form.setData({
            title: announcement.title,
            body: announcement.body,
            published_at: dateValue(announcement.publishedAt),
        });
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        const options = { onSuccess: () => { form.reset(); setEditingId(null); } };
        if (editingId) {
            form.put(`/admin/pengumuman/${editingId}`, options);
        } else {
            form.post('/admin/pengumuman', options);
        }
    };

    return (
        <>
            <Head title="Kelola pengumuman" />
            <AdminLayout>
                <main className="mx-auto max-w-5xl">
                    <p className="text-sm font-semibold text-sky-800">Informasi perpustakaan</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Kelola pengumuman</h1>
                    <form className="glass-card mt-6 space-y-4" onSubmit={submit}>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-800" htmlFor="announcement-title">Judul</label>
                            <input
                                className="min-h-12 w-full rounded-xl border border-sky-200 bg-white/80 px-4"
                                id="announcement-title"
                                onChange={(event) => form.setData('title', event.target.value)}
                                required
                                value={form.data.title}
                            />
                            {form.errors.title && <p className="text-sm text-red-700">{form.errors.title}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-800" htmlFor="announcement-body">Isi pengumuman</label>
                            <textarea
                                className="min-h-36 w-full rounded-xl border border-sky-200 bg-white/80 p-4"
                                id="announcement-body"
                                onChange={(event) => form.setData('body', event.target.value)}
                                required
                                value={form.data.body}
                            />
                            {form.errors.body && <p className="text-sm text-red-700">{form.errors.body}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-800" htmlFor="announcement-published">Waktu publikasi (kosongkan untuk draf)</label>
                            <input
                                className="min-h-12 rounded-xl border border-sky-200 bg-white/80 px-4"
                                id="announcement-published"
                                onChange={(event) => form.setData('published_at', event.target.value)}
                                type="datetime-local"
                                value={form.data.published_at}
                            />
                            {form.errors.published_at && <p className="text-sm text-red-700">{form.errors.published_at}</p>}
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button className="min-h-11 rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900" disabled={form.processing} type="submit">
                                {editingId ? 'Simpan perubahan' : 'Buat pengumuman'}
                            </button>
                            {editingId && (
                                <button
                                    className="min-h-11 rounded-xl border border-sky-200 bg-white/70 px-5 font-semibold text-sky-900"
                                    onClick={() => { form.reset(); setEditingId(null); }}
                                    type="button"
                                >
                                    Batal ubah
                                </button>
                            )}
                        </div>
                    </form>

                    <section className="mt-6 grid gap-4">
                        {announcements.data.map((announcement) => (
                            <article className="glass-card" key={announcement.id}>
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-950">{announcement.title}</h2>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {announcement.publishedAt ? `Terbit ${new Date(announcement.publishedAt).toLocaleString('id-ID')}` : 'Draf'} · {announcement.creator}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-3 text-sm font-semibold">
                                        <button className="text-sky-800 underline-offset-4 hover:underline" onClick={() => edit(announcement)} type="button">Ubah</button>
                                        {!announcement.publishedAt && (
                                            <button className="text-emerald-800 underline-offset-4 hover:underline" onClick={() => router.post(`/admin/pengumuman/${announcement.id}/publish`)} type="button">
                                                Publikasikan
                                            </button>
                                        )}
                                        <button className="text-red-700 underline-offset-4 hover:underline" onClick={() => router.delete(`/admin/pengumuman/${announcement.id}`)} type="button">Hapus</button>
                                    </div>
                                </div>
                                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{announcement.body}</p>
                            </article>
                        ))}
                        {announcements.data.length === 0 && <p className="glass-card text-center text-sm text-slate-600">Belum ada pengumuman.</p>}
                    </section>
                    <div className="mt-6"><Pagination links={announcements.links} /></div>
                </main>
            </AdminLayout>
        </>
    );
}
