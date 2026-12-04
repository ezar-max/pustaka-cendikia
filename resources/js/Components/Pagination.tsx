import { Link } from '@inertiajs/react';
import type { ReactElement } from 'react';

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginationProps = {
    links: PaginationLink[];
};

const formatLabel = (raw: string): string => {
    const cleaned = raw.replace(/&laquo;|&raquo;/g, '').trim();

    if (cleaned.toLowerCase() === 'previous') {
        return 'Sebelumnya';
    }

    if (cleaned.toLowerCase() === 'next') {
        return 'Berikutnya';
    }

    return cleaned;
};

export default function Pagination({ links }: PaginationProps): ReactElement | null {
    const availableLinks = links.filter((link) => link.url !== null);

    if (availableLinks.length < 2) {
        return null;
    }

    return (
        <nav aria-label="Navigasi halaman" className="flex flex-wrap items-center justify-center gap-1.5">
            {links.map((link, index) => {
                const label = formatLabel(link.label);

                return link.url ? (
                    <Link
                        aria-current={link.active ? 'page' : undefined}
                        className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl px-3.5 text-sm font-semibold tabular-nums transition-colors ${
                            link.active
                                ? 'bg-sky-800 text-white shadow-xs'
                                : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                        href={link.url}
                        key={`${link.label}-${index}`}
                        preserveScroll
                    >
                        {label}
                    </Link>
                ) : (
                    <span
                        aria-disabled="true"
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm text-slate-400"
                        key={`${link.label}-${index}`}
                    >
                        {label}
                    </span>
                );
            })}
        </nav>
    );
}
