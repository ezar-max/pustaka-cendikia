import { Head } from '@inertiajs/react';
import type { ReactElement } from 'react';
import Pagination, { type PaginationLink } from '../../Components/Pagination';
import UserLayout from '../../Layouts/UserLayout';

type Announcement = {
    id: number;
    title: string;
    body: string;
    publishedAt: string | null;
    creator: string;
};

export default function AnnouncementsIndex({ announcements }: { announcements: { data: Announcement[]; links: PaginationLink[] } }): ReactElement {
    return (
        <>
            <Head title="Pengumuman" />
            <UserLayout>
                <main className="mx-auto max-w-4xl">
                    <p className="text-sm font-semibold text-sky-800">Informasi perpustakaan</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Pengumuman</h1>
                    <section className="mt-6 grid gap-4">
                        {announcements.data.map((announcement) => (
                            <article className="glass-card" key={announcement.id}>
                                <h2 className="text-xl font-bold text-slate-950">{announcement.title}</h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    {announcement.publishedAt ? new Date(announcement.publishedAt).toLocaleString('id-ID') : ''} · {announcement.creator}
                                </p>
                                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{announcement.body}</p>
                            </article>
                        ))}
                        {announcements.data.length === 0 && <p className="glass-card text-center text-sm text-slate-600">Belum ada pengumuman terbaru.</p>}
                    </section>
                    <div className="mt-6"><Pagination links={announcements.links} /></div>
                </main>
            </UserLayout>
        </>
    );
}
