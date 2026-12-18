import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { useState } from 'react';
import BookCard, { coverColorForCategory, type BookSummary } from '../Components/BookCard';
import CategoryTabs, { type CategoryTab } from '../Components/CategoryTabs';
import UserLayout from '../Layouts/UserLayout';

type ContinueReadingBook = BookSummary & {
    lastPage: number;
    pageCount: number;
    progressPercent: number;
    lastReadAt: string;
};

type WeeklyBook = BookSummary & {
    readingCount: number;
};

type DashboardProps = {
    username: string;
    categories: CategoryTab[];
    continueReading: ContinueReadingBook[];
    weeklyTopBooks: WeeklyBook[];
    recommendedBooks: BookSummary[];
    newBooks: BookSummary[];
    readingStats: { currentlyReading: number; completedBooks: number; activeDays: number };
    weeklyActivity: Array<{ date: string; label: string; bookCount: number }>;
};

type SectionHeadingProps = {
    headingId: string;
    eyebrow: string;
    title: string;
    description?: string;
    action?: ReactElement;
};

const readAtFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
});

function getKnownAuthor(author: string): string | null {
    const trimmedAuthor = author.trim();

    return trimmedAuthor && trimmedAuthor.toLowerCase() !== 'tidak diketahui'
        ? trimmedAuthor
        : null;
}

function getReadHref(book: BookSummary): string | null {
    return book.fileAvailable === false ? null : `/baca/${book.id}`;
}

function SectionHeading({
    headingId,
    eyebrow,
    title,
    description,
    action,
}: SectionHeadingProps): ReactElement {
    return (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#168AC1]">{eyebrow}</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#102E4B] sm:text-2xl" id={headingId}>
                    {title}
                </h2>
                {description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#64788B]">{description}</p>}
            </div>
            {action}
        </div>
    );
}

function ReadingProgressBar({
    title,
    progressPercent,
    compact = false,
    dark = false,
}: {
    title: string;
    progressPercent: number;
    compact?: boolean;
    dark?: boolean;
}): ReactElement {
    return (
        <div
            aria-label={`Progres membaca ${title}`}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={progressPercent}
            className={`overflow-hidden rounded-full ${dark ? 'bg-white/20' : 'bg-[#DFE9F1]'} ${compact ? 'h-1.5' : 'h-2'}`}
            role="progressbar"
        >
            <span
                className={`block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${dark ? 'bg-[#64C8EF]' : 'bg-[#168AC1]'}`}
                style={{ width: `${progressPercent}%` }}
            />
        </div>
    );
}

function RecommendationRow({ book }: { book: BookSummary }): ReactElement {
    const author = getKnownAuthor(book.author);
    const readHref = getReadHref(book);

    return (
        <article className="dashboard-recommendation-row flex min-w-0 items-center gap-3 rounded-2xl border border-[#E1E9F0] bg-white p-3 transition duration-200 hover:-translate-y-0.5 hover:border-[#B9DFF0] hover:shadow-[0_10px_24px_rgba(16,46,75,0.07)] motion-reduce:transition-none sm:gap-4 sm:p-4">
            <Link
                aria-label={`Lihat detail ${book.title}`}
                className="w-[4.5rem] shrink-0 overflow-hidden rounded-xl bg-[#102E4B] shadow-sm sm:w-20"
                href={`/buku/${book.id}`}
            >
                {book.coverUrl ? (
                    <img
                        alt={`Sampul buku ${book.title}`}
                        className="aspect-[3/4] w-full object-cover"
                        decoding="async"
                        loading="lazy"
                        src={book.coverUrl}
                    />
                ) : (
                    <span className={`flex aspect-[3/4] items-end p-2 text-[10px] font-semibold leading-4 text-white ${coverColorForCategory(book.category)}`}>
                        {book.title}
                    </span>
                )}
            </Link>
            <div className="flex min-h-24 min-w-0 flex-1 flex-col justify-center">
                <p className="truncate text-[11px] font-semibold uppercase tracking-[0.1em] text-[#168AC1]">{book.category}</p>
                <Link
                    className="mt-1 line-clamp-2 text-sm font-semibold leading-5 text-[#102E4B] transition-colors hover:text-[#168AC1] focus-visible:rounded-sm sm:text-base"
                    href={`/buku/${book.id}`}
                >
                    {book.title}
                </Link>
                {author && <p className="mt-1 truncate text-xs text-[#64788B]">{author}</p>}
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <span className="truncate text-[11px] font-medium text-[#71869A]">
                        Buku digital
                    </span>
                    <Link
                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FB] px-3 text-xs font-semibold text-[#102E4B] transition-colors hover:bg-[#D9EFF9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168AC1]"
                        href={readHref ?? `/buku/${book.id}`}
                    >
                        {readHref ? 'Baca' : 'Detail'}
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default function Dashboard({
    username,
    categories,
    continueReading,
    weeklyTopBooks,
    recommendedBooks,
    newBooks,
    readingStats,
    weeklyActivity,
}: DashboardProps): ReactElement {
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const matchesCategory = (book: BookSummary): boolean => (
        selectedCategory === null || book.categoryId === selectedCategory
    );
    const visibleContinueReading = continueReading.filter(matchesCategory);
    const visibleRecommendedBooks = recommendedBooks.filter(matchesCategory);
    const visibleWeeklyTopBooks = weeklyTopBooks.filter(matchesCategory);
    const visibleNewBooks = newBooks.filter(matchesCategory);
    const featuredBook = visibleContinueReading[0];
    const featuredAuthor = featuredBook ? getKnownAuthor(featuredBook.author) : null;

    return (
        <>
            <Head title="Beranda" />
            <UserLayout>
                <main className="dashboard-page relative isolate mx-auto max-w-7xl space-y-8">
                    <div aria-hidden="true" className="dashboard-canvas school-library-background pointer-events-none fixed inset-0 -z-10" />

                    <section
                        aria-labelledby="dashboard-welcome-heading"
                        className="dashboard-welcome relative isolate overflow-hidden rounded-[1.25rem] bg-[#102E4B] p-5 text-white shadow-[0_16px_40px_rgba(16,46,75,0.14)] sm:rounded-[1.5rem] sm:p-7 lg:p-8"
                    >
                        <span aria-hidden="true" className="dashboard-welcome-orb absolute -right-20 -top-32 h-72 w-72 rounded-full border border-[#64C8EF]/15" />
                        <span aria-hidden="true" className="dashboard-welcome-orb absolute -bottom-48 right-1/4 h-72 w-72 rounded-full border border-[#64C8EF]/10" />
                        <div className="relative grid items-center gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(19rem,0.95fr)] lg:gap-8">
                            <div>
                                <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#B9E9FA]">
                                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#64C8EF]" />
                                    Pustaka Cendikia · Perpustakaan Digital SMK Negeri 1 Gunung Putri
                                </p>
                                <h1 className="mt-4 max-w-2xl break-words text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl lg:text-[2.5rem]" id="dashboard-welcome-heading">
                                    Selamat datang, <span className="text-[#64C8EF]">{username}</span>
                                </h1>
                                <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
                                    Temukan ebook, simpan progres bacaanmu, dan lanjutkan belajar kapan saja.
                                </p>
                                <div className="mt-5 flex flex-wrap gap-3">
                                    <div className="min-w-[8.5rem] rounded-xl border border-white/10 bg-white/[0.07] px-3.5 py-3">
                                        <p className="text-xl font-semibold tabular-nums text-white">{readingStats.currentlyReading}</p>
                                        <p className="mt-0.5 text-xs font-medium text-white/65">sedang dibaca</p>
                                    </div>
                                    <div className="min-w-[8.5rem] rounded-xl border border-white/10 bg-white/[0.07] px-3.5 py-3">
                                        <p className="text-xl font-semibold tabular-nums text-white">{readingStats.completedBooks}</p>
                                        <p className="mt-0.5 text-xs font-medium text-white/65">selesai dibaca</p>
                                    </div>
                                    <div className="min-w-[8.5rem] rounded-xl border border-white/10 bg-white/[0.07] px-3.5 py-3">
                                        <p className="text-xl font-semibold tabular-nums text-white">{readingStats.activeDays}</p>
                                        <p className="mt-0.5 text-xs font-medium text-white/65">hari aktif 7 hari</p>
                                    </div>
                                    <Link className="inline-flex min-h-11 items-center self-end rounded-xl bg-white px-4 text-sm font-semibold text-[#102E4B] transition hover:bg-[#E9F7FC]" href="/bacaan">
                                        Bacaan Saya
                                    </Link>
                                </div>
                            </div>

                            {featuredBook ? (
                                <article className="dashboard-reader-console relative isolate min-w-0 overflow-hidden rounded-2xl border p-3.5 shadow-[0_12px_30px_rgba(2,18,33,0.12)] backdrop-blur-sm sm:p-4">
                                    <div className="relative z-10 mb-3 flex items-center justify-between gap-2">
                                        <span className="inline-flex min-w-0 items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B9E9FA]">
                                            <span aria-hidden="true" className="dashboard-reader-status-dot h-1.5 w-1.5 shrink-0 rounded-full bg-[#64C8EF]" />
                                            Progres tersimpan
                                        </span>
                                        <span className="shrink-0 rounded-md border border-[#64C8EF]/20 bg-[#64C8EF]/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#B9E9FA]">
                                            Bacaan digital
                                        </span>
                                    </div>
                                    <div className="relative z-10 flex min-w-0 items-center gap-4 sm:gap-5">
                                        <Link
                                            aria-label={`Lanjutkan membaca ${featuredBook.title}`}
                                            className="dashboard-reader-cover relative w-[4.75rem] shrink-0 overflow-hidden rounded-xl bg-[#0A253D] shadow-lg shadow-black/20 ring-1 ring-[#64C8EF]/30 sm:w-24"
                                            href={`/baca/${featuredBook.id}`}
                                        >
                                            {featuredBook.coverUrl ? (
                                                <img
                                                    alt={`Sampul buku ${featuredBook.title}`}
                                                    className="aspect-[3/4] w-full object-cover"
                                                    decoding="async"
                                                    loading="lazy"
                                                    src={featuredBook.coverUrl}
                                                />
                                            ) : (
                                                <span className="flex aspect-[3/4] items-end p-2.5 text-xs font-semibold leading-4 text-white">
                                                    {featuredBook.title}
                                                </span>
                                            )}
                                        </Link>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64C8EF]">Lanjutkan membaca</p>
                                            <p className="mt-1 truncate text-xs font-medium text-white/65">{featuredBook.category}</p>
                                            <h2 className="mt-1 line-clamp-2 text-base font-semibold leading-5 text-white sm:text-lg sm:leading-6">
                                                {featuredBook.title}
                                            </h2>
                                            {featuredAuthor && (
                                                <p className="mt-1 truncate text-xs text-white/65">{featuredAuthor}</p>
                                            )}
                                            <div className="mt-3 flex items-center gap-2">
                                                <ReadingProgressBar
                                                    dark
                                                    compact
                                                    progressPercent={featuredBook.progressPercent}
                                                    title={featuredBook.title}
                                                />
                                                <span className="shrink-0 text-xs font-semibold tabular-nums text-[#B9E9FA]">
                                                    {featuredBook.progressPercent}%
                                                </span>
                                            </div>
                                            <p className="mt-1.5 text-[11px] font-medium tabular-nums text-white/60">
                                                Halaman {featuredBook.lastPage} / {featuredBook.pageCount}
                                            </p>
                                            <Link
                                                className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-3.5 text-xs font-semibold text-[#102E4B] transition-colors hover:bg-[#E9F7FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#64C8EF]"
                                                href={`/baca/${featuredBook.id}`}
                                            >
                                                Lanjutkan
                                                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                                    <path d="M5 12h14m-6-6 6 6-6 6" />
                                                </svg>
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ) : (
                                <div className="flex min-h-40 items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.07] p-4 sm:min-h-44 sm:p-5">
                                    <div className="max-w-sm">
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64C8EF]">
                                            {continueReading.length > 0 ? 'Pilih kategori lain' : 'Awali perjalanan membaca'}
                                        </p>
                                        <h2 className="mt-2 text-lg font-semibold leading-6 text-white">
                                            {continueReading.length > 0 ? 'Belum ada bacaan di kategori ini' : 'Bacaan berikutnya menunggumu'}
                                        </h2>
                                        <p className="mt-1 text-xs leading-5 text-white/70">
                                            {continueReading.length > 0
                                                ? 'Tampilkan semua kategori untuk melihat progres bacaanmu.'
                                                : 'Jelajahi koleksi dan temukan buku yang ingin kamu baca.'}
                                        </p>
                                        {selectedCategory !== null ? (
                                            <button
                                                className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-white px-3.5 text-xs font-semibold text-[#102E4B] transition-colors hover:bg-[#E9F7FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#64C8EF]"
                                                onClick={() => setSelectedCategory(null)}
                                                type="button"
                                            >
                                                Tampilkan semua kategori
                                            </button>
                                        ) : (
                                            <Link
                                                className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-3.5 text-xs font-semibold text-[#102E4B] transition-colors hover:bg-[#E9F7FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#64C8EF]"
                                                href="/koleksi"
                                            >
                                                Jelajahi koleksi
                                                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                                    <path d="M5 12h14m-6-6 6 6-6 6" />
                                                </svg>
                                            </Link>
                                        )}
                                    </div>
                                    <svg aria-hidden="true" className="hidden h-24 w-24 shrink-0 text-[#64C8EF]/75 sm:block" fill="none" viewBox="0 0 96 96">
                                        <rect height="74" rx="8" stroke="currentColor" strokeWidth="2" width="56" x="20" y="10" />
                                        <rect height="56" rx="3" stroke="currentColor" strokeOpacity=".65" width="44" x="26" y="18" />
                                        <path d="M34 31h28M34 38h21M34 45h28M34 52h18" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
                                        <path d="M10 28h8m60 0h8M10 64h8m60 0h8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
                                        <circle cx="48" cy="76" r="2" fill="currentColor" />
                                    </svg>
                                </div>
                            )}
                        </div>
                    </section>

                    <section aria-labelledby="weekly-reading-heading" className="rounded-2xl border border-[#E1E9F0] bg-white p-4 sm:p-5">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#168AC1]">7 hari terakhir</p>
                                <h2 className="mt-1 text-lg font-semibold text-[#102E4B]" id="weekly-reading-heading">Aktivitas harian</h2>
                            </div>
                            <p className="text-xs text-[#64788B]">Jumlah buku yang dibuka per hari</p>
                        </div>
                        <div className="mt-4 grid grid-cols-7 gap-2">
                            {weeklyActivity.map((day) => (
                                <div className="min-w-0 text-center" key={day.date}>
                                    <div className="mx-auto flex h-14 items-end justify-center overflow-hidden rounded-lg bg-[#EDF5FA]">
                                        <span
                                            className="block w-full rounded-t-lg bg-[#168AC1] transition-[height] motion-reduce:transition-none"
                                            style={{ height: `${day.bookCount > 0 ? Math.max(28, day.bookCount * 28) : 4}px` }}
                                        />
                                    </div>
                                    <p className="mt-2 truncate text-[10px] font-semibold uppercase text-[#64788B]">{day.label}</p>
                                    <p className="text-xs font-bold tabular-nums text-[#102E4B]">{day.bookCount}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section aria-label="Filter buku menurut kategori" className="dashboard-category-section">
                        <SectionHeading
                            action={(
                                <Link
                                    className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-2 text-sm font-semibold text-[#102E4B] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168AC1]"
                                    href="/koleksi"
                                >
                                    Semua buku
                                </Link>
                            )}
                            description="Pilih kategori untuk menyaring bacaan yang sesuai."
                            eyebrow="Jelajahi koleksi"
                            headingId="dashboard-categories-heading"
                            title="Mulai dari yang kamu suka"
                        />
                        <CategoryTabs
                            categories={[{ id: null, name: 'Semua' }, ...categories]}
                            onSelect={setSelectedCategory}
                            selected={selectedCategory}
                            variant="dashboard"
                        />
                    </section>

                    <section aria-labelledby="new-books-heading">
                        <SectionHeading
                            action={(
                                <Link
                                    className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-2 text-sm font-semibold text-[#102E4B] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168AC1]"
                                    href="/koleksi"
                                >
                                    Lihat semua
                                </Link>
                            )}
                            description="Koleksi terbaru dari perpustakaan."
                            eyebrow="Baru ditambahkan"
                            headingId="new-books-heading"
                            title="Buku terbaru"
                        />
                        {visibleNewBooks.length > 0 ? (
                            <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 2xl:grid-cols-5">
                                {visibleNewBooks.map((book) => (
                                    <BookCard book={book} key={book.id} readHref={getReadHref(book)} showCoverSkeleton variant="dashboard" />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-[#E1E9F0] bg-white px-5 py-7 text-center">
                                <p className="text-sm leading-6 text-[#64788B]">
                                    {newBooks.length > 0
                                        ? 'Belum ada buku terbaru dalam kategori ini.'
                                        : 'Belum ada buku baru untuk ditampilkan.'}
                                </p>
                                {selectedCategory !== null && (
                                    <button
                                        className="mt-2 min-h-11 px-3 text-sm font-semibold text-[#102E4B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168AC1]"
                                        onClick={() => setSelectedCategory(null)}
                                        type="button"
                                    >
                                        Hapus filter kategori
                                    </button>
                                )}
                            </div>
                        )}
                    </section>

                    <section aria-labelledby="recommendations-heading">
                        <SectionHeading
                            description="Berdasarkan catatan baca yang tercatat di perpustakaan."
                            eyebrow="Dari aktivitas membaca"
                            headingId="recommendations-heading"
                            title="Rekomendasi untukmu"
                        />
                        {visibleRecommendedBooks.length > 0 ? (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {visibleRecommendedBooks.map((book) => (
                                    <RecommendationRow book={book} key={book.id} />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-[#CBD9E4] bg-white px-5 py-7 text-center">
                                <p className="text-sm leading-6 text-[#64788B]">
                                    {recommendedBooks.length > 0
                                        ? 'Belum ada rekomendasi dalam kategori ini.'
                                        : 'Rekomendasi baru akan muncul setelah tersedia buku yang belum kamu baca.'}
                                </p>
                            </div>
                        )}
                    </section>

                    <section className="grid gap-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.85fr)]">
                        <div aria-labelledby="reading-activity-heading">
                            <SectionHeading
                                description="Buku yang terakhir dibuka dan posisi bacaan tersimpan."
                                eyebrow="Riwayat personal"
                                headingId="reading-activity-heading"
                                title="Aktivitas membaca"
                            />
                            {visibleContinueReading.length > 0 ? (
                                <ol className="overflow-hidden rounded-2xl border border-[#E1E9F0] bg-white shadow-[0_2px_8px_rgba(16,46,75,0.035)]">
                                    {visibleContinueReading.map((book) => {
                                        const author = getKnownAuthor(book.author);

                                        return (
                                            <li className="border-b border-[#E8EEF3] last:border-0" key={book.id}>
                                                <Link
                                                    aria-label={`Buka kembali ${book.title}, progres ${book.progressPercent} persen`}
                                                    className="flex min-h-24 items-center gap-3 p-3 transition-colors hover:bg-[#F4F7FB] focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#168AC1] sm:gap-4 sm:p-4"
                                                    href={`/baca/${book.id}`}
                                                >
                                                    <span className="w-12 shrink-0 overflow-hidden rounded-lg bg-[#102E4B] sm:w-14">
                                                        {book.coverUrl ? (
                                                            <img
                                                                alt=""
                                                                className="aspect-[3/4] w-full object-cover"
                                                                decoding="async"
                                                                loading="lazy"
                                                                src={book.coverUrl}
                                                            />
                                                        ) : (
                                                            <span aria-hidden="true" className="flex aspect-[3/4] items-end p-1.5 text-[8px] font-semibold leading-3 text-white">
                                                                {book.title}
                                                            </span>
                                                        )}
                                                    </span>
                                                    <span className="min-w-0 flex-1">
                                                        <span className="flex flex-col justify-between gap-1 sm:flex-row sm:items-start sm:gap-3">
                                                            <span className="min-w-0">
                                                                <span className="block truncate text-xs font-medium text-[#168AC1]">{book.category}</span>
                                                                <span className="mt-0.5 block line-clamp-1 text-sm font-semibold text-[#102E4B]">{book.title}</span>
                                                                {author && <span className="mt-0.5 block truncate text-xs text-[#64788B]">{author}</span>}
                                                            </span>
                                                            <time className="shrink-0 text-xs tabular-nums text-[#64788B]" dateTime={book.lastReadAt}>
                                                                {readAtFormatter.format(new Date(book.lastReadAt))}
                                                            </time>
                                                        </span>
                                                        <span className="mt-2 flex items-center gap-2">
                                                            <ReadingProgressBar
                                                                compact
                                                                progressPercent={book.progressPercent}
                                                                title={book.title}
                                                            />
                                                            <span className="w-9 shrink-0 text-right text-xs font-semibold tabular-nums text-[#102E4B]">
                                                                {book.progressPercent}%
                                                            </span>
                                                        </span>
                                                        <span className="mt-1 block text-xs text-[#64788B]">
                                                            Halaman {book.lastPage} dari {book.pageCount}
                                                        </span>
                                                    </span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ol>
                            ) : (
                                <div className="rounded-2xl border border-dashed border-[#CBD9E4] bg-white px-5 py-7 text-center">
                                    <p className="text-sm leading-6 text-[#64788B]">
                                        {continueReading.length > 0
                                            ? 'Belum ada aktivitas di kategori yang dipilih.'
                                            : 'Aktivitas ebook yang kamu baca akan tersimpan di sini.'}
                                    </p>
                                </div>
                            )}
                        </div>

                        <aside aria-labelledby="weekly-top-heading">
                            <SectionHeading
                                description="Diurutkan dari catatan baca selama tujuh hari terakhir."
                                eyebrow="Komunitas pembaca"
                                headingId="weekly-top-heading"
                                title="Teratas minggu ini"
                            />
                            {visibleWeeklyTopBooks.length > 0 ? (
                                <ol className="divide-y divide-[#E8EEF3] rounded-2xl border border-[#E1E9F0] bg-white shadow-[0_2px_8px_rgba(16,46,75,0.035)]">
                                    {visibleWeeklyTopBooks.map((book, index) => {
                                        const author = getKnownAuthor(book.author);

                                        return (
                                            <li className="flex items-center gap-3 px-4 py-3.5" key={book.id}>
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FB] text-sm font-semibold tabular-nums text-[#102E4B]">
                                                    {index + 1}
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <Link
                                                        className="block truncate text-sm font-semibold text-[#102E4B] hover:text-[#168AC1] focus-visible:rounded-sm"
                                                        href={`/buku/${book.id}`}
                                                    >
                                                        {book.title}
                                                    </Link>
                                                    {author && <p className="mt-0.5 truncate text-xs text-[#64788B]">{author}</p>}
                                                </div>
                                                <span className="shrink-0 text-right text-xs tabular-nums text-[#64788B]">
                                                    {book.readingCount} catatan
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ol>
                            ) : (
                                <div className="rounded-2xl border border-dashed border-[#CBD9E4] bg-white px-5 py-7 text-center">
                                    <p className="text-sm leading-6 text-[#64788B]">
                                        {weeklyTopBooks.length > 0
                                            ? 'Belum ada buku di kategori ini minggu ini.'
                                            : 'Belum ada catatan baca untuk tujuh hari terakhir.'}
                                    </p>
                                </div>
                            )}
                        </aside>
                    </section>
                </main>
            </UserLayout>
        </>
    );
}
