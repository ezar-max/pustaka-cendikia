import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type RankedReader = {
    id: number;
    rank: number;
    username: string;
    nis: string | null;
    className: string | null;
    booksReadCount: number;
    booksCompletedCount: number;
    currentlyReadingCount: number;
    lastReadAt: string | null;
};

type ReaderPage = {
    data: RankedReader[];
    links: PaginationLink[];
    total: number;
};

type Props = {
    readers: ReaderPage;
};

const numberFormatter = new Intl.NumberFormat('id-ID');
const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

function rankBadgeClass(rank: number): string {
    if (rank === 1) {
        return 'bg-amber-100 text-amber-800 ring-amber-200';
    }

    if (rank === 2) {
        return 'bg-slate-200 text-slate-700 ring-slate-300';
    }

    if (rank === 3) {
        return 'bg-orange-100 text-orange-800 ring-orange-200';
    }

    return 'bg-slate-100 text-slate-600 ring-slate-200';
}

export default function ReadingRankingIndex({ readers }: Props): ReactElement {
    const columns: DataTableColumn<RankedReader>[] = [
        {
            key: 'rank',
            label: 'Peringkat',
            render: (reader) => (
                <span className={`inline-flex h-9 min-w-9 items-center justify-center rounded-full text-sm font-bold ring-1 ring-inset ${rankBadgeClass(reader.rank)}`}>
                    {reader.rank}
                </span>
            ),
        },
        {
            key: 'username',
            label: 'Akun pengguna',
            render: (reader) => (
                <div className="min-w-[13rem]">
                    <Link
                        className="inline-flex min-h-11 items-center rounded-md font-semibold text-sky-800 underline-offset-4 transition-colors hover:text-sky-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                        href={`/admin/peringkat/${reader.id}`}
                    >
                        {reader.username}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">
                        {reader.nis ? `NIS ${reader.nis}` : 'NIS belum diisi'}
                        {reader.className ? ` · ${reader.className}` : ''}
                    </p>
                    <p className="text-xs text-sky-700">Lihat buku yang dibaca</p>
                </div>
            ),
        },
        {
            key: 'booksReadCount',
            label: 'Buku dibaca',
            align: 'right',
            render: (reader) => <span className="font-semibold tabular-nums text-slate-900">{numberFormatter.format(reader.booksReadCount)}</span>,
        },
        {
            key: 'booksCompletedCount',
            label: 'Buku tamat',
            align: 'right',
            render: (reader) => <span className="font-semibold tabular-nums text-slate-900">{numberFormatter.format(reader.booksCompletedCount)}</span>,
        },
        {
            key: 'currentlyReadingCount',
            label: 'Sedang dibaca',
            align: 'right',
            render: (reader) => <span className="tabular-nums text-slate-700">{numberFormatter.format(reader.currentlyReadingCount)}</span>,
        },
        {
            key: 'lastReadAt',
            label: 'Terakhir membaca',
            render: (reader) => (
                <span className="whitespace-nowrap text-xs text-slate-600">
                    {reader.lastReadAt ? dateFormatter.format(new Date(reader.lastReadAt)) : '—'}
                </span>
            ),
        },
    ];

    return (
        <>
            <Head title="Ranking Pembaca" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        description="Lihat jumlah buku yang dibaca dan ditamatkan oleh setiap pengguna."
                        eyebrow="Pustaka Cendikia · SMK Negeri 1 Gunung Putri"
                        title="Ranking Pembaca"
                    />

                    <section className="glass-card mt-6 flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm font-semibold text-slate-900">Urutan ranking</p>
                            <p className="mt-1 text-xs text-slate-500">Buku unik dibaca terbanyak, lalu buku tamat sebagai pemecah seri.</p>
                        </div>
                        <p className="text-sm font-semibold tabular-nums text-sky-800">
                            {numberFormatter.format(readers.total)} akun dengan aktivitas membaca
                        </p>
                    </section>

                    <section aria-label="Daftar ranking pembaca" className="mt-5">
                        <DataTable
                            columns={columns}
                            emptyMessage="Pengguna akan muncul di sini setelah memiliki progres membaca buku."
                            emptyTitle="Belum ada data ranking"
                            rows={readers.data}
                        />
                        <div className="mt-4">
                            <Pagination links={readers.links} />
                        </div>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
