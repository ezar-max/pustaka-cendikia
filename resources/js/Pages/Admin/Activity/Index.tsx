import { Head } from '@inertiajs/react';
import type { ReactElement } from 'react';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type Activity = {
    id: number;
    user: string;
    action: string;
    subjectType: string | null;
    subjectId: number | null;
    createdAt: string | null;
};

export default function AdminActivityIndex({ logs }: { logs: { data: Activity[]; links: PaginationLink[] } }): ReactElement {
    return (
        <>
            <Head title="Log aktivitas" />
            <AdminLayout>
                <main className="mx-auto max-w-6xl">
                    <p className="text-sm font-semibold text-sky-800">Audit administrator</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Log aktivitas</h1>
                    <section className="mt-6 grid gap-3">
                        {logs.data.map((log) => (
                            <article className="glass-card flex flex-wrap items-start justify-between gap-3" key={log.id}>
                                <div>
                                    <p className="font-semibold text-slate-900">{log.user}</p>
                                    <p className="mt-1 text-sm text-slate-700">{log.action}</p>
                                    {log.subjectType && <p className="mt-1 text-xs text-slate-500">{log.subjectType} #{log.subjectId}</p>}
                                </div>
                                <time className="text-sm text-slate-500" dateTime={log.createdAt ?? undefined}>
                                    {log.createdAt ? new Date(log.createdAt).toLocaleString('id-ID') : '—'}
                                </time>
                            </article>
                        ))}
                        {logs.data.length === 0 && <p className="glass-card text-center text-sm text-slate-600">Belum ada aktivitas tercatat.</p>}
                    </section>
                    <div className="mt-6"><Pagination links={logs.links} /></div>
                </main>
            </AdminLayout>
        </>
    );
}
