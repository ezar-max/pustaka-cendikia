import type { ReactElement } from 'react';

type StatusBadgeProps = {
    status: string;
};

const statusStyles: Record<string, string> = {
    menunggu: 'bg-amber-100 text-amber-900',
    disetujui: 'bg-emerald-100 text-emerald-900',
    ditolak: 'bg-red-100 text-red-800',
    dibatalkan: 'bg-slate-100 text-slate-700',
    dipinjam: 'bg-teal-100 text-teal-900',
    dikembalikan: 'bg-emerald-100 text-emerald-900',
    terlambat: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }: StatusBadgeProps): ReactElement {
    return (
        <span className={`inline-flex min-h-7 items-center rounded-full px-3 text-xs font-semibold ${statusStyles[status] ?? 'bg-slate-100 text-slate-700'}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
}
