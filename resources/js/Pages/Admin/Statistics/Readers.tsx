import { Head } from '@inertiajs/react';
import type { ReactElement } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type ReaderRow = { username: string; progressPercent: number; lastReadAt: string | null };
type ReaderPage = { data: ReaderRow[]; links: PaginationLink[]; total: number };

type Props = {
    readers: ReaderPage;
    filters: { mode: string; from: string; to: string; category: number | null };
};

const numberFormatter = new Intl.NumberFormat('id-ID');
const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

export default function StatisticsReaders({ readers, filters }: Props): ReactElement {
    const query = new URLSearchParams({
        mode: filters.mode,
        from: filters.from,
        to: filters.to,
        category: filters.category?.toString() ?? '',
    }).toString();

    return (
        <>
            <Head title="Pembaca buku" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        backHref={`/admin/statistik?${query}`}
                        backLabel="Kembali ke statistik"
                        description="Daftar akun pengguna, progres membaca, dan waktu terakhir membaca."
                        eyebrow="Pustaka Cendikia · SMK Negeri 1 Gunung Putri"
                        title="Pembaca buku"
                    />

                    <section aria-label="Daftar pembaca buku" className="glass-card mt-6 overflow-hidden">
                        <div className="border-b border-slate-100 px-5 py-4">
                            <h2 className="font-semibold text-slate-950">Daftar pembaca</h2>
                            <p className="mt-1 text-xs text-slate-500">{numberFormatter.format(readers.total)} akun terdata</p>
                        </div>
                        {readers.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3">Nama akun</th>
                                            <th className="px-4 py-3 text-right">Progres</th>
                                            <th className="px-5 py-3">Terakhir dibaca</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {readers.data.map((reader, index) => (
                                            <tr className="transition-colors hover:bg-slate-50/70" key={`${reader.username}-${index}`}>
                                                <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">{reader.username}</td>
                                                <td className="whitespace-nowrap px-4 py-4 text-right font-semibold tabular-nums text-slate-900">{reader.progressPercent}%</td>
                                                <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">
                                                    {reader.lastReadAt ? dateFormatter.format(new Date(reader.lastReadAt)) : '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="px-5 py-10 text-center text-sm text-slate-600">Belum ada data pembaca untuk buku ini.</p>
                        )}
                        <div className="border-t border-slate-100 px-4 py-3">
                            <Pagination links={readers.links} />
                        </div>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
