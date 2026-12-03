import type { ReactElement } from 'react';
import { Link } from '@inertiajs/react';

export type BookSummary = {
    id: number;
    title: string;
    author: string;
    category: string;
    type: 'fisik' | 'ebook';
    coverUrl?: string | null;
};

type BookCardProps = {
    book: BookSummary;
};

export default function BookCard({ book }: BookCardProps): ReactElement {
    return (
        <article className="glass-card group flex h-full flex-col p-3 transition duration-200 hover:border-sky-200 hover:shadow-md sm:p-4">
            <Link aria-label={`Lihat detail ${book.title}`} className="block overflow-hidden rounded-xl focus-visible:outline-offset-4" href={`/buku/${book.id}`}>
                {book.coverUrl ? (
                    <img alt={`Sampul buku ${book.title}`} className="aspect-[3/4] w-full object-cover transition duration-300 group-hover:scale-[1.03]" src={book.coverUrl} />
                ) : (
                    <div className="relative flex aspect-[3/4] items-end overflow-hidden rounded-xl bg-gradient-to-br from-sky-100 via-stone-50 to-emerald-200 p-4">
                        <span aria-hidden="true" className="absolute right-4 top-4 h-10 w-10 rounded-full border border-white/70 bg-white/30" />
                        <div className="relative flex h-full w-full flex-col justify-between rounded-xl border border-white/80 bg-white/20 p-3 sm:p-4">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-900">{book.category}</span>
                            <span className="line-clamp-3 text-lg font-bold leading-6 text-sky-950 sm:text-xl">{book.title}</span>
                        </div>
                    </div>
                )}
            </Link>
            <h2 className="mt-4 line-clamp-2 min-h-12 font-semibold leading-6 text-slate-900">
                <Link href={`/buku/${book.id}`}>{book.title}</Link>
            </h2>
            <p className="mt-1 truncate text-sm text-slate-600">{book.author}</p>
            <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs">
                <span className="truncate text-sky-800">{book.category}</span>
                <span className="shrink-0 rounded-full bg-white/70 px-2.5 py-1 font-semibold text-slate-700">
                    {book.type === 'fisik' ? 'Buku fisik' : 'Ebook'}
                </span>
            </div>
        </article>
    );
}
