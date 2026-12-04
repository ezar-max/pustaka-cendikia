import { Head } from '@inertiajs/react';
import type { ReactElement } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import DataTable, { type DataTableColumn } from '../../../Components/DataTable';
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

const actionLabels: Record<string, string> = {
    'admin.dashboard': 'Membuka dashboard admin',
    'admin.statistik': 'Melihat laporan statistik',
    'admin.statistik.export': 'Mengekspor statistik ke Excel',
    'admin.buku.index': 'Melihat daftar buku',
    'admin.buku.create': 'Membuka formulir tambah buku',
    'admin.buku.store': 'Menambahkan buku baru',
    'admin.buku.edit': 'Membuka formulir ubah buku',
    'admin.buku.update': 'Memperbarui data buku',
    'admin.buku.deactivate': 'Menonaktifkan buku',
    'admin.kategori.index': 'Melihat daftar kategori',
    'admin.kategori.store': 'Menambahkan kategori baru',
    'admin.kategori.update': 'Memperbarui kategori',
    'admin.kategori.destroy': 'Menghapus kategori',
    'admin.pengguna.index': 'Melihat daftar pengguna',
    'admin.pengguna.create': 'Membuka formulir tambah akun',
    'admin.pengguna.store': 'Membuat akun pengguna baru',
    'admin.pengguna.show': 'Melihat detail riwayat pengguna',
    'admin.pengguna.edit': 'Membuka formulir ubah akun',
    'admin.pengguna.update': 'Memperbarui data akun pengguna',
    'admin.pengguna.status': 'Mengubah status aktif pengguna',
    'admin.peminjaman.index': 'Melihat daftar peminjaman',
    'admin.peminjaman.approve': 'Menyetujui pengajuan peminjaman',
    'admin.peminjaman.reject': 'Menolak pengajuan peminjaman',
    'admin.peminjaman.picked-up': 'Mencatat pengambilan buku',
    'admin.peminjaman.return': 'Mencatat pengembalian buku',
    'admin.peminjaman.fine-paid': 'Mencatat pelunasan denda',
    'admin.chat.index': 'Membuka daftar percakapan chat',
    'admin.chat.show': 'Membuka percakapan anggota',
    'admin.chat.store': 'Mengirim balasan chat anggota',
    'admin.pengaturan.index': 'Membuka pengaturan peminjaman',
    'admin.pengaturan.update': 'Memperbarui pengaturan peminjaman',
    'admin.aktivitas.index': 'Melihat log aktivitas',
};

const formatTimestamp = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date)) : '—';

export default function AdminActivityIndex({ logs }: { logs: { data: Activity[]; links: PaginationLink[] } }): ReactElement {
    const columns: DataTableColumn<Activity>[] = [
        {
            key: 'user',
            label: 'Administrator',
            render: (log) => (
                <div className="flex items-center gap-2.5 text-left">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                        {log.user.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="font-semibold text-slate-900">{log.user}</span>
                </div>
            ),
        },
        {
            key: 'action',
            label: 'Aktivitas',
            render: (log) => (
                <div className="text-left">
                    <p className="font-medium text-slate-800">{actionLabels[log.action] ?? log.action}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">{log.action}</p>
                </div>
            ),
        },
        {
            key: 'subjectType',
            label: 'Target',
            render: (log) =>
                log.subjectType ? (
                    <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                        {log.subjectType} #{log.subjectId}
                    </span>
                ) : (
                    <span className="text-slate-400">—</span>
                ),
        },
        {
            key: 'createdAt',
            label: 'Waktu',
            align: 'right',
            render: (log) => (
                <time className="text-xs font-medium text-slate-500 tabular-nums" dateTime={log.createdAt ?? undefined}>
                    {formatTimestamp(log.createdAt)}
                </time>
            ),
        },
    ];

    return (
        <>
            <Head title="Log aktivitas" />
            <AdminLayout>
                <main className="mx-auto max-w-6xl">
                    <AdminPageHeader
                        description="Rekam jejak seluruh akses dan tindakan administratif untuk audit keamanan."
                        eyebrow="Audit administrator"
                        title="Log aktivitas"
                    />

                    <div className="mt-6">
                        <DataTable
                            columns={columns}
                            emptyMessage="Catatan aktivitas administrator akan muncul secara otomatis di sini."
                            emptyTitle="Belum ada aktivitas tercatat"
                            rows={logs.data}
                        />
                    </div>
                    <div className="mt-6">
                        <Pagination links={logs.links} />
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
