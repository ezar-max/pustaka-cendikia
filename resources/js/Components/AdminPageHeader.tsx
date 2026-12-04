import { Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';

type AdminPageHeaderProps = {
    eyebrow: string;
    title: string;
    description?: string;
    backHref?: string;
    backLabel?: string;
    actions?: ReactNode;
};

export default function AdminPageHeader({
    eyebrow,
    title,
    description,
    backHref,
    backLabel,
    actions,
}: AdminPageHeaderProps): ReactElement {
    return (
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
            <div className="min-w-0">
                {backHref && backLabel && (
                    <Link
                        className="mb-3 inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
                        href={backHref}
                    >
                        {backLabel}
                    </Link>
                )}
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-700">{eyebrow}</p>
                <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
                {description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
        </header>
    );
}
