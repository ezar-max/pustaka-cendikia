import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import GlassCard from '../../Components/GlassCard';
import StatusBadge from '../../Components/StatusBadge';
import UserLayout from '../../Layouts/UserLayout';

type BookDetail = {
    id: number;
    title: string;
    author: string;
    category: string;
    type: 'ebook' | 'fisik';
    coverUrl: string | null;
    description: string | null;
    publisher: string | null;
    year: number | null;
    isbn: string | null;
    pageCount: number;
    stockAvailable: number | null;
    shelfLocation: string | null;
    readingProgress: {
        lastPage: number;
        startedAt: string | null;
        lastReadAt: string | null;
        completedAt: string | null;
    } | null;
    averageRating: number;
    isFavorite: boolean;
    myReview: { rating: number; comment: string | null } | null;
    reviews: { rating: number; comment: string | null; username: string }[];
};

type BookShowProps = {
    book: BookDetail;
};

export default function BookShow({ book }: BookShowProps): ReactElement {
    const reviewForm = useForm({
        rating: book.myReview?.rating ?? 5,
        comment: book.myReview?.comment ?? '',
    });
    const submitReview = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        reviewForm.post(`/buku/${book.id}/ulasan`, { preserveScroll: true });
    };
    const isPhysicalBook = book.type === 'fisik';

    return (
        <>
            <Head title={book.title} />
            <UserLayout>
                <main className="mx-auto max-w-5xl">
                    <Link className="text-sm font-semibold text-sky-800 hover:underline" href="/koleksi">
                        Kembali ke koleksi
                    </Link>
                    <div className="mt-5 grid gap-5 md:grid-cols-[minmax(15rem,0.65fr)_1fr]">
                        <div className="glass-card">
                            {book.coverUrl ? (
                                <img alt={`Sampul buku ${book.title}`} className="aspect-[3/4] w-full rounded-xl object-cover" src={book.coverUrl} />
                            ) : (
                                <div className="flex aspect-[3/4] items-end rounded-xl bg-gradient-to-br from-sky-100 to-sky-200 p-5">
                                    <div className="flex h-full w-full flex-col justify-between rounded-lg border border-white/80 bg-white/30 p-4">
                                        <span className="text-sm font-semibold text-sky-900">{book.category}</span>
                                        <span className="text-2xl font-bold text-sky-950">{book.title}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                        <GlassCard>
                            <p className="text-sm font-semibold text-sky-800">{book.category}</p>
                            <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-slate-950">{book.title}</h1>
                            <p className="mt-2 text-lg text-slate-600">{book.author}</p>
                            <p className="mt-2 text-sm font-medium text-sky-900">
                                Nilai rata-rata {book.averageRating > 0 ? `${book.averageRating} dari 5` : 'belum tersedia'}
                            </p>
                            <div className="mt-5 flex flex-wrap items-center gap-3">
                                        {isPhysicalBook ? (
                                            <>
                                                <StatusBadge status="Buku fisik" />
                                                <StatusBadge status={`${book.stockAvailable ?? 0} tersedia`} />
                                            </>
                                        ) : (
                                            <>
                                                <StatusBadge status="Bacaan digital" />
                                                <span className="text-sm text-slate-600">{book.pageCount} halaman</span>
                                                {book.readingProgress?.completedAt ? (
                                                    <StatusBadge status="Selesai dibaca" />
                                                ) : book.readingProgress ? (
                                                    <StatusBadge status={`Sedang dibaca · ${book.readingProgress.lastPage} hal.`} />
                                                ) : null}
                                            </>
                                        )}
                            </div>
                            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-sky-100 py-5 text-sm">
                                <dt className="text-slate-500">Penerbit</dt>
                                <dd className="text-right font-medium text-slate-800">{book.publisher || 'Tidak tersedia'}</dd>
                                <dt className="text-slate-500">Tahun terbit</dt>
                                <dd className="text-right font-medium text-slate-800">{book.year || 'Tidak tersedia'}</dd>
                                <dt className="text-slate-500">ISBN</dt>
                                <dd className="text-right font-medium text-slate-800">{book.isbn || 'Tidak tersedia'}</dd>
                                {isPhysicalBook && (
                                    <>
                                        <dt className="text-slate-500">Lokasi rak</dt>
                                        <dd className="text-right font-medium text-slate-800">{book.shelfLocation || 'Tanyakan ke petugas'}</dd>
                                    </>
                                )}
                            </dl>
                            <h2 className="mt-5 font-semibold text-slate-900">Tentang buku</h2>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                                {book.description || 'Belum ada deskripsi untuk buku ini.'}
                            </p>
                            <div className="mt-6 flex flex-wrap items-center gap-2">
                                {!isPhysicalBook && (
                                    <Link
                                        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-sky-800 px-6 font-semibold text-white hover:bg-sky-900"
                                        href={`/baca/${book.id}`}
                                    >
                                        {book.readingProgress && !book.readingProgress.completedAt ? 'Lanjutkan membaca' : 'Baca sekarang'}
                                    </Link>
                                )}
                                <button
                                    className={`inline-flex min-h-12 items-center justify-center rounded-xl border px-5 font-semibold transition-colors ${
                                        book.isFavorite
                                            ? 'border-accent bg-accent text-accent-foreground hover:bg-accent/90'
                                            : 'border-sky-200 text-sky-900 hover:bg-sky-50'
                                    }`}
                                    onClick={() => book.isFavorite
                                        ? router.delete(`/favorit/${book.id}`, { preserveScroll: true })
                                        : router.post(`/favorit/${book.id}`, {}, { preserveScroll: true })}
                                    type="button"
                                >
                                    {book.isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
                                </button>
                            </div>
                        </GlassCard>
                    </div>
                    <section className="mt-8">
                        <h2 className="mb-4 text-xl font-bold text-slate-950">Ulasan pembaca</h2>
                        <form className="glass-card mb-4 grid gap-4" onSubmit={submitReview}>
                            <label className="grid gap-2 text-sm font-semibold text-slate-800" htmlFor="review-rating">
                                Nilai buku
                                <select
                                    className="min-h-11 rounded-xl border border-sky-200 bg-white/80 px-3"
                                    id="review-rating"
                                    onChange={(event) => reviewForm.setData('rating', Number(event.target.value))}
                                    value={reviewForm.data.rating}
                                >
                                    {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} dari 5</option>)}
                                </select>
                                {reviewForm.errors.rating && <span className="font-normal text-red-700">{reviewForm.errors.rating}</span>}
                            </label>
                            <label className="grid gap-2 text-sm font-semibold text-slate-800" htmlFor="review-comment">
                                Komentar (opsional)
                                <textarea
                                    className="min-h-24 rounded-xl border border-sky-200 bg-white/80 px-4 py-3 font-normal"
                                    id="review-comment"
                                    maxLength={3000}
                                    onChange={(event) => reviewForm.setData('comment', event.target.value)}
                                    value={reviewForm.data.comment}
                                />
                                {reviewForm.errors.comment && <span className="font-normal text-red-700">{reviewForm.errors.comment}</span>}
                            </label>
                            <button className="min-h-11 justify-self-start rounded-xl bg-sky-800 px-5 font-semibold text-white" disabled={reviewForm.processing} type="submit">
                                {book.myReview ? 'Perbarui ulasan' : 'Kirim ulasan'}
                            </button>
                        </form>
                        {book.reviews.length > 0 ? (
                            <div className="grid gap-3">
                                {book.reviews.map((review, index) => (
                                    <GlassCard key={`${review.username}-${index}`}>
                                        <div className="flex items-center justify-between gap-4">
                                            <p className="font-semibold text-slate-900">{review.username}</p>
                                            <p className="text-sm text-sky-800">Nilai {review.rating} dari 5</p>
                                        </div>
                                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                                            {review.comment || 'Tanpa komentar.'}
                                        </p>
                                    </GlassCard>
                                ))}
                            </div>
                        ) : (
                            <div className="glass-card py-8 text-center text-sm text-slate-600">
                                Belum ada ulasan untuk buku ini.
                            </div>
                        )}
                    </section>
                </main>
            </UserLayout>
        </>
    );
}
