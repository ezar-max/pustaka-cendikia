import type { ReactElement } from 'react';
import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export type BookSummary = {
    id: number;
    title: string;
    author: string;
    category: string;
    type: 'ebook' | 'fisik';
    coverUrl?: string | null;
    coverSrcSet?: string | null;
    categoryId?: number;
    fileAvailable?: boolean;
    stockAvailable?: number | null;
};

type BookCardProps = {
    book: BookSummary;
    readHref?: string | null;
    showCoverSkeleton?: boolean;
    variant?: 'default' | 'landing' | 'dashboard';
};

const coverColors: Record<string, string> = {
    Fiksi: 'bg-indigo-700',
    Sains: 'bg-emerald-700',
    Sejarah: 'bg-amber-700',
    'Pengembangan Diri': 'bg-rose-700',
    Teknologi: 'bg-sky-800',
};

export function coverColorForCategory(category: string): string {
    return coverColors[category] ?? 'bg-slate-700';
}

export default function BookCard({
    book,
    readHref = '/login',
    showCoverSkeleton = false,
    variant = 'default',
}: BookCardProps): ReactElement {
    const coverContainerRef = useRef<HTMLDivElement>(null);
    const [isCoverLoading, setIsCoverLoading] = useState(showCoverSkeleton && Boolean(book.coverUrl));
    const [isCoverNearViewport, setIsCoverNearViewport] = useState(variant !== 'landing');
    const author = book.author?.trim();
    const hasKnownAuthor = Boolean(author && author.toLowerCase() !== 'tidak diketahui');
    const isPhysicalBook = book.type === 'fisik';
    const isAvailable = isPhysicalBook ? (book.stockAvailable ?? 0) > 0 : book.fileAvailable !== false;
    const availability = isPhysicalBook
        ? isAvailable ? `${book.stockAvailable} tersedia` : 'Stok habis'
        : book.fileAvailable === false ? 'Belum siap' : 'Baca online';
    const coverAspectClass = variant === 'landing' ? 'aspect-[2/3]' : 'aspect-[3/4]';

    useEffect(() => {
        if (variant !== 'landing' || isCoverNearViewport || !book.coverUrl) {
            return;
        }

        const coverContainer = coverContainerRef.current;

        if (!coverContainer) {
            return;
        }

        if (!('IntersectionObserver' in window)) {
            setIsCoverNearViewport(true);

            return;
        }

        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                setIsCoverNearViewport(true);
                observer.disconnect();
            }
        }, { rootMargin: '200px 0px' });

        observer.observe(coverContainer);

        return () => observer.disconnect();
    }, [book.coverUrl, isCoverNearViewport, variant]);

    return (
        <article className={`glass-card group flex h-full flex-col p-2.5 transition duration-200 hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg active:scale-[0.985] motion-reduce:transition-none sm:p-3 ${variant === 'landing' ? 'landing-book-card' : ''} ${variant === 'dashboard' ? 'dashboard-book-card' : ''}`}>
            <div className="book-card-cover group relative overflow-hidden rounded-xl" ref={coverContainerRef}>
                <Link aria-label={`Lihat detail ${book.title}`} className="block overflow-hidden rounded-xl focus-visible:outline-offset-4" href={`/buku/${book.id}`}>
                    {book.coverUrl ? (
                        isCoverNearViewport ? (
                            <img
                                alt={`Sampul buku ${book.title}`}
                                className={`book-card-cover-image ${coverAspectClass} w-full object-cover`}
                                decoding="async"
                                fetchPriority={variant === 'landing' ? 'low' : 'auto'}
                                loading="lazy"
                                onError={showCoverSkeleton ? () => setIsCoverLoading(false) : undefined}
                                onLoad={showCoverSkeleton ? () => setIsCoverLoading(false) : undefined}
                                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 45vw"
                                src={book.coverUrl}
                                srcSet={book.coverSrcSet ?? undefined}
                            />
                        ) : (
                            <span aria-hidden="true" className={`book-card-cover-image ${coverAspectClass} block w-full bg-[#E5EDF3]`} />
                        )
                    ) : (
                        <div className={`book-card-cover-image relative flex ${coverAspectClass} items-end overflow-hidden rounded-xl p-3 sm:p-4 ${coverColorForCategory(book.category)}`}>
                            <span aria-hidden="true" className="absolute -right-7 -top-7 h-24 w-24 rounded-full border border-white/20" />
                            <div className="relative flex h-full w-full flex-col justify-between border-l-2 border-white/60 py-1 pl-3">
                                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/85 sm:text-[11px]">{book.category}</span>
                                <span className="line-clamp-4 text-base font-bold leading-5 text-white sm:text-lg sm:leading-6">{book.title}</span>
                            </div>
                        </div>
                    )}
                </Link>
                {isCoverLoading && (
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[1] animate-pulse bg-[#E5EDF3] motion-reduce:animate-none"
                    />
                )}
                {readHref && variant !== 'dashboard' && (
                    <Link aria-label={`Baca ${book.title}`} className="book-card-read-link landing-button" href={readHref}>
                        {isPhysicalBook ? 'Detail' : 'Baca'}
                        <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M5 12h14m-6-6 6 6-6 6" />
                        </svg>
                    </Link>
                )}
            </div>
            <h2 className={`mt-3 line-clamp-2 min-h-10 text-sm font-semibold leading-5 sm:mt-4 sm:min-h-12 sm:text-base sm:leading-6 ${
                variant === 'landing' || variant === 'dashboard' ? 'text-[#102E4B]' : 'text-slate-900'
            }`}>
                <Link href={`/buku/${book.id}`}>{book.title}</Link>
            </h2>
            {hasKnownAuthor && (
                <p className={`mt-1 truncate text-xs sm:text-sm ${
                    variant === 'landing' || variant === 'dashboard' ? 'text-[#64788B]' : 'text-slate-600'
                }`}>{author}</p>
            )}
            <div className={`mt-auto flex items-center justify-between gap-1.5 pt-3 sm:gap-2 ${variant === 'dashboard' ? 'text-xs' : 'text-[10px] sm:text-xs'}`}>
                <span className={`min-w-0 truncate font-medium ${
                    variant === 'landing'
                        ? 'rounded-full bg-[#EAF5FB] px-2 py-1 text-[#0876A5]'
                        : variant === 'dashboard'
                          ? 'text-[#168AC1]'
                          : 'text-sky-800'
                }`}>{book.category}</span>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 font-semibold ${
                    isAvailable ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}>
                    <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${isAvailable ? 'bg-emerald-600' : 'bg-slate-400'}`} />
                    {availability}
                </span>
            </div>
            {readHref && variant === 'dashboard' && (
                <Link
                    aria-label={`Baca ${book.title}`}
                    className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#EAF5FB] px-3 text-xs font-semibold text-[#102E4B] transition-colors hover:bg-[#D9EFF9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168AC1]"
                    href={readHref}
                >
                    {isPhysicalBook ? 'Detail' : 'Baca'}
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M5 12h14m-6-6 6 6-6 6" />
                    </svg>
                </Link>
            )}
        </article>
    );
}
