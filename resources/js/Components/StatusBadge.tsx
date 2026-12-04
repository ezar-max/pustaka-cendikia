import type { ReactElement } from 'react';

type StatusBadgeProps = {
    status: string;
    label?: string;
};

const statusStyles: Record<string, { badge: string; dot: string }> = {
    menunggu: {
        badge: 'bg-accent/15 text-accent-foreground ring-accent/25',
        dot: 'bg-accent',
    },
    disetujui: {
        badge: 'bg-sky-50 text-sky-800 ring-sky-700/20',
        dot: 'bg-sky-600',
    },
    ditolak: {
        badge: 'bg-status-overdue/10 text-status-overdue ring-status-overdue/20',
        dot: 'bg-status-overdue',
    },
    dibatalkan: {
        badge: 'bg-slate-100 text-slate-600 ring-slate-500/15',
        dot: 'bg-slate-400',
    },
    dipinjam: {
        badge: 'bg-status-borrowed/10 text-status-borrowed ring-status-borrowed/20',
        dot: 'bg-status-borrowed',
    },
    dikembalikan: {
        badge: 'bg-status-returned/10 text-status-returned ring-status-returned/20',
        dot: 'bg-status-returned',
    },
    terlambat: {
        badge: 'bg-status-overdue/10 text-status-overdue ring-status-overdue/20',
        dot: 'bg-status-overdue',
    },
    aktif: {
        badge: 'bg-sky-50 text-sky-800 ring-sky-700/20',
        dot: 'bg-sky-600',
    },
    nonaktif: {
        badge: 'bg-slate-100 text-slate-600 ring-slate-500/15',
        dot: 'bg-slate-400',
    },
    terbit: {
        badge: 'bg-sky-50 text-sky-800 ring-sky-700/20',
        dot: 'bg-sky-600',
    },
    terjadwal: {
        badge: 'bg-accent/15 text-accent-foreground ring-accent/25',
        dot: 'bg-accent',
    },
    draf: {
        badge: 'bg-slate-100 text-slate-600 ring-slate-500/15',
        dot: 'bg-slate-400',
    },
};

export default function StatusBadge({ status, label }: StatusBadgeProps): ReactElement {
    const normalized = status.toLowerCase();
    const style = statusStyles[normalized] ?? {
        badge: 'bg-slate-100 text-slate-700 ring-slate-500/15',
        dot: 'bg-slate-400',
    };
    const displayLabel = label ?? status.charAt(0).toUpperCase() + status.slice(1);

    return (
        <span className={`inline-flex min-h-6.5 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style.badge}`}>
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {displayLabel}
        </span>
    );
}
