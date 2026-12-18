import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import UserLayout from '../../Layouts/UserLayout';

type BookTile = {
    id: number;
    title: string;
    author: string;
    category: string;
    coverUrl: string | null;
};

type ReadingBook = BookTile & {
    lastPage: number;
    pageCount: number;
    progressPercent: number;
    startedAt: string | null;
    lastReadAt: string | null;
    completedAt: string | null;
};

type ReadingLibraryProps = {
    currentlyReading: ReadingBook[];
    completedBooks: ReadingBook[];
    recommendedBooks: BookTile[];
    notStartedBooks: BookTile[];
};

function BookCover({ book }: { book: BookTile }): ReactElement {
    return book.coverUrl ? (
        <img
            alt={`Sampul buku ${book.title}`}
            className="aspect-[3/4] w-full object-cover"
            decoding="async"
            loading="lazy"
            src={book.coverUrl}
        />
    ) : (
        <div className="flex aspect-[3/4] items-end bg-gradient-to-br from-sky-800 to-slate-950 p-3 text-sm font-semibold leading-5 text-white">
            {book.title}
        </div>
    );
}

function ReadingCard({ book, completed = false }: { book: ReadingBook; completed?: boolean }): ReactElement {
    return (
        <article className="glass-card flex min-w-0 flex-col gap-4 p-4 sm:flex-row">
            <Link
                aria-label={`Buka detail ${book.title}`}
                className="w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 sm:w-28"
                href={`/buku/${book.id}`}
            >
                <BookCover book={book} />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">{book.category}</p>
                <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-6 text-slate-950">{book.title}</h3>
                <p className="mt-1 truncate text-sm text-slate-600">{book.author}</p>
                <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-600">
                    <span>{completed ? 'Selesai dibaca' : `Halaman ${book.lastPage} dari ${book.pageCount || '—'}`}</span>
                    <span className="font-semibold tabular-nums">{completed ? '100%' : `${book.progressPercent}%`}</span>
                </div>
                <div aria-label={`Progres membaca ${book.title}`} aria-valuemax={100} aria-valuemin={0} aria-valuenow={completed ? 100 : book.progressPercent} className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar">
                    <span className="block h-full rounded-full bg-sky-700" style={{ width: `${completed ? 100 : book.progressPercent}%` }} />
                </div>
                <Link
                    className="mt-4 inline-flex min-h-11 items-center justify-center self-start rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white transition hover:bg-sky-900"
                    href={`/baca/${book.id}`}
                >
                    {completed ? 'Baca kembali' : 'Lanjutkan membaca'}
                </Link>
            </div>
        </article>
    );
}

function BookGrid({ books, action }: { books: BookTile[]; action: string }): ReactElement {
    return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {books.map((book) => (
                <article className="glass-card flex min-w-0 flex-col p-2.5" key={book.id}>
                    <Link aria-label={`Lihat ${book.title}`} className="overflow-hidden rounded-xl" href={`/buku/${book.id}`}>
                        <BookCover book={book} />
                    </Link>
                    <p className="mt-3 truncate text-[11px] font-semibold uppercase tracking-wide text-sky-800">{book.category}</p>
                    <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-slate-950">{book.title}</h3>
                    <p className="mt-1 truncate text-xs text-slate-600">{book.author}</p>
                    <Link
                        className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 px-3 text-xs font-semibold text-sky-900 transition hover:bg-sky-100"
                        href={`/baca/${book.id}`}
                    >
                        {action}
                    </Link>
                </article>
            ))}
        </div>
    );
}

function EmptyState({ children }: { children: string }): ReactElement {
    return <p className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 py-8 text-center text-sm text-slate-600">{children}</p>;
}

export default function ReadingLibraryIndex({
    currentlyReading,
    completedBooks,
    recommendedBooks,
    notStartedBooks,
}: ReadingLibraryProps): ReactElement {
    return (
        <>
            <Head title="Bacaan Saya" />
            <UserLayout>
                <main className="mx-auto max-w-7xl space-y-9">
                    <header className="rounded-3xl bg-gradient-to-br from-slate-950 via-sky-950 to-slate-900 p-6 text-white shadow-xl shadow-sky-950/10 sm:p-8">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">Pustaka Cendikia · Ruang baca digital</p>
                        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Bacaan Saya</h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
                            Lanjutkan bacaanmu, lihat buku yang sudah selesai, dan temukan bacaan berikutnya.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3 text-sm">
                            <span className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
                                <strong className="mr-2 text-lg tabular-nums">{currentlyReading.length}</strong>
                                sedang dibaca
                            </span>
                            <span className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
                                <strong className="mr-2 text-lg tabular-nums">{completedBooks.length}</strong>
                                selesai dibaca
                            </span>
                        </div>
                    </header>

                    <section aria-labelledby="currently-reading-title">
                        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky-800">Teruskan langkahmu</p>
                                <h2 className="mt-1 text-xl font-semibold text-slate-950" id="currently-reading-title">Sedang dibaca</h2>
                            </div>
                            <Link className="inline-flex min-h-11 items-center font-semibold text-sky-800 hover:text-sky-950" href="/koleksi">Jelajahi koleksi</Link>
                        </div>
                        {currentlyReading.length > 0 ? (
                            <div className="grid gap-4 lg:grid-cols-2">
                                {currentlyReading.map((book) => <ReadingCard book={book} key={book.id} />)}
                            </div>
                        ) : (
                            <EmptyState>Belum ada bacaan yang dimulai. Pilih buku dari koleksi untuk mulai membaca.</EmptyState>
                        )}
                    </section>

                    <section aria-labelledby="completed-title">
                        <div className="mb-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky-800">Perjalanan yang tuntas</p>
                            <h2 className="mt-1 text-xl font-semibold text-slate-950" id="completed-title">Selesai dibaca</h2>
                        </div>
                        {completedBooks.length > 0 ? (
                            <div className="grid gap-4 lg:grid-cols-2">
                                {completedBooks.map((book) => <ReadingCard book={book} completed key={book.id} />)}
                            </div>
                        ) : (
                            <EmptyState>Buku yang kamu tandai selesai akan tersimpan di sini.</EmptyState>
                        )}
                    </section>

                    <section aria-labelledby="recommendations-title">
                        <div className="mb-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky-800">Pilihan untukmu</p>
                            <h2 className="mt-1 text-xl font-semibold text-slate-950" id="recommendations-title">Rekomendasi bacaan</h2>
                        </div>
                        {recommendedBooks.length > 0 ? <BookGrid action="Baca sekarang" books={recommendedBooks} /> : <EmptyState>Belum ada rekomendasi baru. Coba jelajahi semua buku yang tersedia.</EmptyState>}
                    </section>

                    <section aria-labelledby="not-started-title">
                        <div className="mb-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky-800">Untuk nanti</p>
                            <h2 className="mt-1 text-xl font-semibold text-slate-950" id="not-started-title">Belum dimulai</h2>
                        </div>
                        {notStartedBooks.length > 0 ? <BookGrid action="Mulai membaca" books={notStartedBooks} /> : <EmptyState>Semua buku yang tersedia sudah masuk ke daftar bacaanmu.</EmptyState>}
                    </section>
                </main>
            </UserLayout>
        </>
    );
}
