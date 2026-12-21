import { Head } from '@inertiajs/react';
import type { ReactElement } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import StatusBadge from '../../../Components/StatusBadge';
import AdminLayout from '../../../Layouts/AdminLayout';

type ReaderBook = {
    id: number;
    title: string;
    author: string;
    type: string;
    status: string;
    progressPercent: number | null;
    lastReadAt: string | null;
};

type Props = {
    reader: {
        id: number;
        username: string;
        nis: string | null;
        className: string | null;
    };
    books: {
        data: ReaderBook[];
        links: PaginationLink[];
        total: number;
    };
};

const numberFormatter = new Intl.NumberFormat('id-ID');
const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

export default function RankedReaderHistory({ reader, books }: Props): ReactElement {
    const columns: DataTableColumn<ReaderBook>[] = [
        {
            key: 'title',
            label: 'Judul buku',
            render: (book) => (
                <div className="min-w-[13rem]">
                    <p className="font-semibold text-slate-900">{book.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{book.author}</p>
                </div>
            ),
        },
        {
            key: 'type',
            label: 'Jenis',
            render: (book) => <span>{book.type === 'ebook' ? 'E-book' : 'Fisik'}</span>,
        },
        {
            key: 'status',
            label: 'Status baca',
            render: (book) => <StatusBadge status={book.status} />,
        },
        {
            key: 'progressPercent',
            label: 'Progres',
            align: 'right',
            render: (book) => (
                <span className="font-semibold tabular-nums text-slate-800">
                    {book.progressPercent === null ? '—' : `${book.progressPercent}%`}
                </span>
            ),
        },
        {
            key: 'lastReadAt',
            label: 'Terakhir dibaca',
            render: (book) => (
                <span className="whitespace-nowrap text-xs text-slate-600">
                    {book.lastReadAt ? dateFormatter.format(new Date(book.lastReadAt)) : '—'}
                </span>
            ),
        },
    ];

    return (
        <>
            <Head title={`Bacaan ${reader.username}`} />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        backHref="/admin/peringkat"
                        backLabel="Kembali ke Ranking Pembaca"
                        description="Daftar buku yang aktivitas membacanya tercatat untuk akun ini."
                        eyebrow="Ranking Pembaca · Detail akun"
                        title={reader.username}
                    />

                    <section className="glass-card mt-6 flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm font-semibold text-slate-900">Informasi akun</p>
                            <p className="mt-1 text-xs text-slate-500">
                                {reader.nis ? `NIS ${reader.nis}` : 'NIS belum diisi'}
                                {reader.className ? ` · Kelas ${reader.className}` : ''}
                            </p>
                        </div>
                        <p className="text-sm font-semibold tabular-nums text-sky-800">
                            {numberFormatter.format(books.total)} buku tercatat
                        </p>
                    </section>

                    <section aria-label={`Daftar buku yang dibaca ${reader.username}`} className="mt-5">
                        <DataTable
                            columns={columns}
                            emptyMessage="Buku akan tampil setelah aktivitas membaca akun ini tercatat."
                            emptyTitle="Belum ada buku tercatat"
                            rows={books.data}
                        />
                        <div className="mt-4">
                            <Pagination links={books.links} />
                        </div>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
