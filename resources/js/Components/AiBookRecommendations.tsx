import type { ReactElement } from 'react';

export type AiBookSuggestion = {
    id: number;
    title: string;
    author: string;
    category: string;
    description: string;
    coverUrl: string | null;
    detailUrl: string;
    readUrl: string;
};

type AiBookRecommendationsProps = {
    books: AiBookSuggestion[];
};

export default function AiBookRecommendations({ books }: AiBookRecommendationsProps): ReactElement | null {
    if (books.length === 0) {
        return null;
    }

    return (
        <section aria-label="Buku dari koleksi perpustakaan" className="mt-3 space-y-2">
            <p className="text-xs font-semibold text-slate-600">Buku dari koleksi perpustakaan</p>
            {books.map((book) => (
                <article className="flex gap-3 rounded-xl border border-sky-100 bg-white p-3" key={book.id}>
                    {book.coverUrl ? (
                        <img
                            alt={`Sampul buku ${book.title}`}
                            className="h-20 w-14 shrink-0 rounded-lg object-cover"
                            height={160}
                            loading="lazy"
                            src={book.coverUrl}
                            width={112}
                        />
                    ) : (
                        <span aria-hidden="true" className="flex h-20 w-14 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                            <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
                                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V5H6.5A2.5 2.5 0 0 0 4 7.5v12Z" />
                                <path d="M4 19.5v-12M8 7h8" />
                            </svg>
                        </span>
                    )}
                    <div className="min-w-0 flex-1">
                        <h4 className="break-words text-sm font-bold leading-5 text-slate-900">{book.title}</h4>
                        <p className="mt-1 text-xs text-slate-600">{book.author}</p>
                        <p className="mt-1 text-xs font-medium text-sky-800">{book.category}</p>
                        {book.description && <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-600">{book.description}</p>}
                        <div className="mt-2 flex flex-wrap gap-2">
                            <a className="inline-flex min-h-11 items-center rounded-lg border border-sky-200 px-3 text-xs font-semibold text-sky-900 transition hover:bg-sky-50" href={book.detailUrl}>
                                Detail
                            </a>
                            <a className="inline-flex min-h-11 items-center rounded-lg bg-sky-800 px-3 text-xs font-semibold text-white transition hover:bg-sky-900" href={book.readUrl}>
                                Baca ebook
                            </a>
                        </div>
                    </div>
                </article>
            ))}
        </section>
    );
}
