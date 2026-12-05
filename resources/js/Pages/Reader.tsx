import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useEffect, useRef, useState } from 'react';
import FormField from '../Components/FormField';
import UserLayout from '../Layouts/UserLayout';

type ReaderProps = {
    book: {
        id: number;
        title: string;
        pageCount: number | null;
    };
    lastPage: number;
};

export default function Reader({ book, lastPage }: ReaderProps): ReactElement {
    const form = useForm({ last_page: String(lastPage) });
    const readerRef = useRef<HTMLElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [fullscreenError, setFullscreenError] = useState<string | null>(null);

    useEffect(() => {
        const syncFullscreenState = (): void => {
            setIsFullscreen(document.fullscreenElement === readerRef.current);
        };

        document.addEventListener('fullscreenchange', syncFullscreenState);

        return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
    }, []);

    const saveProgress = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(`/baca/${book.id}/progres`);
    };

    const toggleFullscreen = async (): Promise<void> => {
        const reader = readerRef.current;

        if (!reader) {
            setFullscreenError('Pembaca ebook belum siap. Muat ulang halaman dan coba lagi.');
            return;
        }

        setFullscreenError(null);

        try {
            if (document.fullscreenElement === reader) {
                await document.exitFullscreen();
            } else {
                await reader.requestFullscreen();
            }
        } catch {
            setFullscreenError('Layar penuh tidak dapat diaktifkan. Periksa izin browser lalu coba lagi.');
        }
    };

    return (
        <>
            <Head title={`Baca ${book.title}`} />
            <UserLayout>
                <main className="mx-auto max-w-[88rem]">
                    <section
                        aria-label={`Pembaca ebook ${book.title}`}
                        className="ebook-reader-shell mt-1 overflow-hidden rounded-[1.5rem] border border-sky-100 bg-slate-950 shadow-2xl shadow-sky-950/15"
                        ref={readerRef}
                    >
                        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                <Link
                                    aria-label="Kembali ke detail buku"
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-800"
                                    href={`/buku/${book.id}`}
                                >
                                    <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                        <path d="m15 18-6-6 6-6M9 12h11" />
                                    </svg>
                                </Link>
                                <span aria-hidden="true" className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-800 sm:flex">
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                        <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v17H7.5A2.5 2.5 0 0 0 5 21.5v-17Z" />
                                        <path d="M5 4.5v17M9 6h7M9 9h7" />
                                    </svg>
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sky-700">Sedang membaca</p>
                                    <h1 className="mt-0.5 truncate text-base font-bold text-slate-950 sm:text-lg">{book.title}</h1>
                                    <p className="text-xs text-slate-500">
                                        {book.pageCount ? `${book.pageCount} halaman` : 'Dokumen PDF'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto sm:justify-end">
                                <form className="flex min-w-0 flex-1 items-end gap-2 sm:flex-none" onSubmit={saveProgress}>
                                    <div className="w-full max-w-32">
                                        <FormField
                                            className="min-h-11 bg-white"
                                            error={form.errors.last_page}
                                            id="last_page"
                                            label="Halaman terakhir"
                                            max={book.pageCount ?? undefined}
                                            min="1"
                                            onChange={(event) => form.setData('last_page', event.target.value)}
                                            type="number"
                                            value={form.data.last_page}
                                        />
                                    </div>
                                    <button
                                        className="min-h-11 shrink-0 rounded-xl bg-sky-800 px-3 text-sm font-semibold text-white transition hover:bg-sky-900 disabled:opacity-60 sm:px-4"
                                        disabled={form.processing}
                                        type="submit"
                                    >
                                        {form.processing ? 'Menyimpan...' : 'Simpan progres'}
                                    </button>
                                </form>
                                <button
                                    aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Masuk layar penuh'}
                                    aria-pressed={isFullscreen}
                                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-800 sm:px-4"
                                    onClick={toggleFullscreen}
                                    type="button"
                                >
                                    <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                        {isFullscreen
                                            ? <><path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5" /></>
                                            : <><path d="M3 8V3h5M16 3h5v5M3 16v5h5M21 16v5h-5" /></>}
                                    </svg>
                                    <span className="hidden sm:inline">{isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}</span>
                                </button>
                            </div>
                        </header>
                        {fullscreenError && (
                            <p className="border-b border-rose-200 bg-rose-50 px-5 py-3 text-sm font-medium text-rose-800" role="alert">
                                {fullscreenError}
                            </p>
                        )}
                        <div className="ebook-reader-frame bg-slate-900 p-2 sm:p-4">
                        <iframe
                            className="ebook-reader-pdf h-[min(74dvh,68rem)] min-h-[24rem] w-full rounded-xl bg-white sm:min-h-[30rem]"
                            src={`/baca/${book.id}/file`}
                            title={`Pembaca PDF: ${book.title}`}
                        />
                        </div>
                    </section>
                </main>
            </UserLayout>
        </>
    );
}
