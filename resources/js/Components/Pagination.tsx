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

export default function Pagination({ links }: PaginationProps): ReactElement | null {
    const availableLinks = links.filter((link) => link.url !== null);

    if (availableLinks.length < 2) {
        return null;
    }

    return (
        <nav aria-label="Navigasi halaman" className="flex flex-wrap justify-center gap-2">
            {links.map((link, index) =>
                link.url ? (
                    <Link
                        aria-current={link.active ? 'page' : undefined}
                        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl px-3 text-sm font-semibold ${
                            link.active
                                ? 'bg-sky-800 text-white'
                                : 'border border-sky-200 bg-white/70 text-sky-900 hover:bg-white'
                        }`}
                        href={link.url}
                        key={`${link.label}-${index}`}
                        preserveScroll
                    >
                        {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                    </Link>
                ) : (
                    <span
                        aria-disabled="true"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl px-3 text-sm text-slate-400"
                        key={`${link.label}-${index}`}
                    >
                        {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                    </span>
                ),
            )}
        </nav>
    );
}
