import { Head, Link, router } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import Modal from '../Components/Modal';
import UserLayout from '../Layouts/UserLayout';

type PageFlipEvent = {
    data: number;
};

type PageFlipApi = {
    loadFromImages: (images: string[]) => void;
    on: (event: 'flip', callback: (event: PageFlipEvent) => void) => void;
    turnToPage: (pageNumber: number) => void;
    flipPrev: () => void;
    flipNext: () => void;
    destroy: () => void;
};

type PageFlipConstructor = new (
    element: HTMLElement,
    settings: {
        width: number;
        height: number;
        size: 'stretch';
        minWidth: number;
        maxWidth: number;
        minHeight: number;
        maxHeight: number;
        autoSize: boolean;
        usePortrait: boolean;
        showCover: boolean;
        mobileScrollSupport: boolean;
        maxShadowOpacity: number;
    },
) => PageFlipApi;

declare global {
    interface Window {
        St?: {
            PageFlip: PageFlipConstructor;
        };
    }
}

type ReaderProps = {
    book: {
        id: number;
        title: string;
        category: string | null;
        coverUrl: string | null;
        pageCount: number;
        pageUrls: string[];
    };
    conversionError: string | null;
    lastPage: number;
    completedAt: string | null;
    readingNotes: Array<{
        page: number;
        isBookmarked: boolean;
        note: string | null;
    }>;
};

type ProgressPayload = {
    last_page: number;
    completed?: boolean;
};

export default function Reader({ book, conversionError, lastPage, completedAt: initialCompletedAt, readingNotes: initialReadingNotes }: ReaderProps): ReactElement {
    const pageUrlsKey = book.pageUrls.join('\n');
    const readerRef = useRef<HTMLElement>(null);
    const flipbookRef = useRef<HTMLDivElement>(null);
    const pageFlipRef = useRef<PageFlipApi | null>(null);
    const pendingProgressRef = useRef<ProgressPayload | null>(null);
    const requestInFlightRef = useRef(false);
    const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isNightMode, setIsNightMode] = useState(false);
    const [fullscreenError, setFullscreenError] = useState<string | null>(null);
    const [pageFlipError, setPageFlipError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(Math.max(1, lastPage));
    const [saveState, setSaveState] = useState<'idle' | 'pending' | 'saving' | 'saved' | 'error'>('idle');
    const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
    const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);
    const [readingNotes, setReadingNotes] = useState(initialReadingNotes);
    const [noteDraft, setNoteDraft] = useState('');
    const [isBookmarkedDraft, setIsBookmarkedDraft] = useState(true);
    const [completedAt, setCompletedAt] = useState<string | null>(initialCompletedAt);

    const openNoteDialog = (): void => {
        const existingNote = readingNotes.find((item) => item.page === currentPage);
        setNoteDraft(existingNote?.note ?? '');
        setIsBookmarkedDraft(existingNote?.isBookmarked ?? true);
        setIsNoteDialogOpen(true);
    };

    const saveCurrentPageNote = (): void => {
        router.post(`/baca/${book.id}/catatan`, {
            page: currentPage,
            note: noteDraft.trim() || null,
            is_bookmarked: isBookmarkedDraft,
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setReadingNotes((notes) => [
                    ...notes.filter((item) => item.page !== currentPage),
                    {
                        page: currentPage,
                        isBookmarked: isBookmarkedDraft,
                        note: noteDraft.trim() || null,
                    },
                ].sort((left, right) => left.page - right.page));
                setIsNoteDialogOpen(false);
            },
        });
    };

    const deleteCurrentPageNote = (): void => {
        router.delete(`/baca/${book.id}/catatan/${currentPage}`, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setReadingNotes((notes) => notes.filter((item) => item.page !== currentPage));
                setIsNoteDialogOpen(false);
            },
        });
    };

    const flushProgress = useCallback((): void => {
        if (requestInFlightRef.current || pendingProgressRef.current === null) {
            return;
        }

        const payload = pendingProgressRef.current;
        pendingProgressRef.current = null;
        requestInFlightRef.current = true;
        setSaveState('saving');

        router.post(`/baca/${book.id}/progres`, payload, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                if (payload.completed) {
                    setCompletedAt(new Date().toISOString());
                }

                setSaveState('saved');
            },
            onError: () => setSaveState('error'),
            onFinish: () => {
                requestInFlightRef.current = false;
                if (pendingProgressRef.current !== null) {
                    flushProgress();
                }
            },
        });
    }, [book.id]);

    const queueProgressSave = useCallback((page: number, completed = false): void => {
        pendingProgressRef.current = {
            last_page: page,
            ...(completed ? { completed: true } : {}),
        };
        setSaveState('pending');

        if (saveTimeoutRef.current !== null) {
            clearTimeout(saveTimeoutRef.current);
        }

        saveTimeoutRef.current = setTimeout(flushProgress, 650);
    }, [flushProgress]);

    useEffect(() => {
        const element = flipbookRef.current;

        if (!element || book.pageUrls.length === 0) {
            return;
        }

        let disposed = false;
        let script = document.querySelector<HTMLScriptElement>('#st-page-flip-script');
        const handleFlip = (event: PageFlipEvent): void => {
            const pageNumber = event.data + 1;
            setCurrentPage(pageNumber);
            queueProgressSave(pageNumber);
        };
        const initialize = (): void => {
            if (disposed) {
                return;
            }

            const PageFlip = window.St?.PageFlip;

            if (!PageFlip) {
                setPageFlipError('Flipbook gagal dimuat. Muat ulang halaman atau periksa koneksi internet.');
                return;
            }

            try {
                const pageFlip = new PageFlip(element, {
                    width: 460,
                    height: 650,
                    size: 'stretch',
                    minWidth: 280,
                    maxWidth: 1100,
                    minHeight: 360,
                    maxHeight: 1400,
                    autoSize: true,
                    usePortrait: true,
                    showCover: true,
                    mobileScrollSupport: true,
                    maxShadowOpacity: 0.3,
                });

                pageFlipRef.current = pageFlip;
                pageFlip.on('flip', handleFlip);
                pageFlip.loadFromImages(book.pageUrls);

                const firstPage = Math.min(Math.max(lastPage - 1, 0), book.pageUrls.length - 1);
                pageFlip.turnToPage(firstPage);
                setCurrentPage(firstPage + 1);
            } catch {
                setPageFlipError('Flipbook gagal disiapkan. Muat ulang halaman untuk mencoba kembali.');
            }
        };
        const handleScriptError = (): void => {
            setPageFlipError('Flipbook gagal dimuat. Periksa koneksi internet lalu muat ulang halaman.');
        };

        if (window.St?.PageFlip) {
            initialize();
        } else {
            script ??= document.createElement('script');
            script.id = 'st-page-flip-script';
            script.src = 'https://unpkg.com/page-flip@2.0.7/dist/js/page-flip.browser.js';
            script.async = true;
            script.addEventListener('load', initialize);
            script.addEventListener('error', handleScriptError);

            if (!script.isConnected) {
                document.head.appendChild(script);
            }
        }

        return () => {
            disposed = true;
            script?.removeEventListener('load', initialize);
            script?.removeEventListener('error', handleScriptError);
            pageFlipRef.current?.destroy();
            pageFlipRef.current = null;

            if (saveTimeoutRef.current !== null) {
                clearTimeout(saveTimeoutRef.current);
            }
        };
    }, [book.id, pageUrlsKey, queueProgressSave]);

    useEffect(() => {
        const syncFullscreenState = (): void => {
            setIsFullscreen(document.fullscreenElement === readerRef.current);
        };

        document.addEventListener('fullscreenchange', syncFullscreenState);

        return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
    }, []);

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

    const confirmCompletion = (): void => {
        setIsCompletionDialogOpen(false);
        queueProgressSave(currentPage, true);
    };

    const progressPercent = completedAt
        ? 100
        : (book.pageCount > 0
            ? Math.max(0, Math.min(100, Math.round(currentPage / book.pageCount * 100)))
            : 0);
    const displayedPage = completedAt && book.pageCount > 0 ? book.pageCount : currentPage;
    const saveStatus = {
        idle: 'Progres tersimpan otomatis saat berpindah halaman',
        pending: 'Menyiapkan penyimpanan…',
        saving: 'Menyimpan progres…',
        saved: 'Progres tersimpan otomatis',
        error: 'Gagal menyimpan progres. Periksa koneksi lalu pindah halaman lagi.',
    }[saveState];

    return (
        <>
            <Head title={`Baca ${book.title}`} />
            <UserLayout>
                <main className="mx-auto max-w-[88rem]">
                    <section
                        aria-label={`Pembaca ebook ${book.title}`}
                        className={`ebook-reader-shell mt-1 overflow-x-hidden rounded-[1.5rem] border shadow-2xl transition-colors ${
                            isNightMode ? 'border-slate-700 bg-slate-950 shadow-black/30' : 'border-sky-100 bg-slate-950 shadow-sky-950/15'
                        }`}
                        ref={readerRef}
                    >
                        <header className={`flex flex-wrap items-center justify-between gap-4 border-b px-4 py-4 sm:px-6 ${
                            isNightMode ? 'border-slate-700 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-950'
                        }`}>
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                <Link
                                    aria-label="Kembali ke Bacaan Saya"
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                                        isNightMode ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700' : 'border-slate-200 bg-white text-slate-600 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-800'
                                    }`}
                                    href="/bacaan"
                                >
                                    <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                        <path d="m15 18-6-6 6-6M9 12h11" />
                                    </svg>
                                </Link>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sky-700">Pustaka Cendikia · SMK Negeri 1 Gunung Putri</p>
                                    <h1 className="mt-0.5 truncate text-base font-bold sm:text-lg">{book.title}</h1>
                                    <p className={`text-xs ${isNightMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                        {book.category ? `${book.category} · ` : ''}{book.pageCount ? `${book.pageCount} halaman` : 'Dokumen PDF'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
                                <p aria-live="polite" className={`mr-auto min-h-11 content-center text-xs font-medium sm:mr-2 ${saveState === 'error' ? 'text-rose-700' : isNightMode ? 'text-slate-300' : 'text-slate-600'}`} role="status">
                                    {saveStatus}
                                </p>
                                <button
                                    aria-pressed={readingNotes.some((item) => item.page === currentPage && item.isBookmarked)}
                                    className={`min-h-11 rounded-xl border px-3 text-xs font-semibold transition ${
                                        readingNotes.some((item) => item.page === currentPage && item.isBookmarked)
                                            ? 'border-sky-600 bg-sky-600 text-white'
                                            : isNightMode
                                                ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                                                : 'border-slate-200 bg-white text-slate-700 hover:bg-sky-50'
                                    }`}
                                    onClick={openNoteDialog}
                                    type="button"
                                >
                                    {readingNotes.some((item) => item.page === currentPage && item.isBookmarked) ? 'Bookmark tersimpan' : 'Bookmark & catatan'}
                                </button>
                                {completedAt ? (
                                    <span className="inline-flex min-h-11 items-center rounded-xl bg-emerald-50 px-3 text-xs font-semibold text-emerald-800">
                                        Selesai dibaca
                                    </span>
                                ) : (
                                    <button
                                        className="min-h-11 rounded-xl bg-emerald-700 px-3 text-xs font-semibold text-white transition hover:bg-emerald-800"
                                        onClick={() => setIsCompletionDialogOpen(true)}
                                        type="button"
                                    >
                                        Tandai selesai
                                    </button>
                                )}
                                <button
                                    aria-pressed={isNightMode}
                                    className={`min-h-11 rounded-xl border px-3 text-xs font-semibold transition ${
                                        isNightMode ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                    }`}
                                    onClick={() => setIsNightMode((enabled) => !enabled)}
                                    type="button"
                                >
                                    {isNightMode ? 'Mode terang' : 'Mode malam'}
                                </button>
                                <button
                                    aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Masuk layar penuh'}
                                    aria-pressed={isFullscreen}
                                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition sm:px-4 ${
                                        isNightMode ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700' : 'border-slate-200 bg-white text-slate-700 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-800'
                                    }`}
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
                        <div className={`border-b px-4 py-3 sm:px-6 ${isNightMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'}`}>
                            <div className="flex items-center justify-between gap-3 text-xs">
                                <span className={isNightMode ? 'text-slate-300' : 'text-slate-600'}>Progres bacaan</span>
                                <span className={`font-semibold tabular-nums ${isNightMode ? 'text-slate-100' : 'text-slate-900'}`}>{progressPercent}% · halaman {displayedPage} dari {book.pageCount || '—'}</span>
                            </div>
                            <div aria-label={`Progres membaca ${book.title}`} aria-valuemax={100} aria-valuemin={0} aria-valuenow={progressPercent} className={`mt-2 h-2 overflow-hidden rounded-full ${isNightMode ? 'bg-slate-700' : 'bg-slate-100'}`} role="progressbar">
                                <span className="block h-full rounded-full bg-sky-600 transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${progressPercent}%` }} />
                            </div>
                        </div>
                        {fullscreenError && (
                            <p className="border-b border-rose-200 bg-rose-50 px-5 py-3 text-sm font-medium text-rose-800" role="alert">
                                {fullscreenError}
                            </p>
                        )}
                        <div
                            className={`ebook-reader-frame relative isolate min-h-[32rem] bg-cover bg-center p-2 transition-colors sm:p-4 ${
                                isNightMode ? 'bg-slate-950' : 'bg-slate-900'
                            }`}
                            style={book.coverUrl ? {
                                backgroundImage: `linear-gradient(rgb(4 16 28 / ${isNightMode ? '58%' : '48%'}), rgb(4 16 28 / ${isNightMode ? '66%' : '56%'})), url("${book.coverUrl}")`,
                            } : undefined}
                        >
                            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 backdrop-blur-2xl" />
                            <div className={`relative z-10 rounded-xl p-3 sm:p-6 ${isNightMode ? 'bg-slate-950/65' : 'bg-slate-100/90'}`}>
                                {book.pageUrls.length > 0 ? (
                                    <>
                                        <div
                                            aria-label={`Flipbook ${book.title}`}
                                            className="mx-auto min-h-[26rem] w-full max-w-[72rem] sm:min-h-[38rem]"
                                            ref={flipbookRef}
                                        />
                                        {pageFlipError && (
                                            <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800" role="alert">
                                                {pageFlipError}
                                            </p>
                                        )}
                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                                            <button
                                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                disabled={currentPage <= 1 || pageFlipError !== null}
                                                onClick={() => pageFlipRef.current?.flipPrev()}
                                                type="button"
                                            >
                                                Sebelumnya
                                            </button>
                                            <p aria-live="polite" className="text-sm font-semibold text-white">
                                                Halaman {currentPage} / {book.pageCount || book.pageUrls.length}
                                            </p>
                                            <button
                                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                disabled={currentPage >= (book.pageCount || book.pageUrls.length) || pageFlipError !== null}
                                                onClick={() => pageFlipRef.current?.flipNext()}
                                                type="button"
                                            >
                                                Berikutnya
                                            </button>
                                        </div>
                                        {currentPage >= (book.pageCount || book.pageUrls.length) && !completedAt && (
                                            <p className="mt-3 text-center text-xs leading-5 text-white/85">
                                                Kamu berada di halaman terakhir. Tandai selesai hanya setelah benar-benar menuntaskan buku.
                                            </p>
                                        )}
                                    </>
                                ) : (
                                    <div className="flex min-h-[26rem] items-center justify-center rounded-xl bg-white px-6 text-center sm:min-h-[38rem]">
                                        <p className="max-w-lg text-sm font-medium leading-6 text-slate-600" role="status">
                                            {conversionError ?? 'Halaman buku belum tersedia. Hubungi admin untuk memeriksa file PDF.'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </main>
            </UserLayout>
            <Modal
                description={`Tandai halaman ${currentPage} agar mudah ditemukan kembali.`}
                onClose={() => setIsNoteDialogOpen(false)}
                open={isNoteDialogOpen}
                title="Bookmark dan catatan halaman"
            >
                <label className="mt-1 flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700">
                    <input
                        checked={isBookmarkedDraft}
                        className="h-4 w-4 rounded border-slate-300 text-sky-700"
                        onChange={(event) => setIsBookmarkedDraft(event.target.checked)}
                        type="checkbox"
                    />
                    Simpan sebagai bookmark halaman {currentPage}
                </label>
                <label className="mt-4 block text-sm font-semibold text-slate-700" htmlFor="reading-note">
                    Catatan pribadi
                </label>
                <textarea
                    className="mt-2 min-h-28 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                    id="reading-note"
                    maxLength={2000}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    placeholder="Tulis ringkasan, kutipan, atau hal yang ingin diingat..."
                    value={noteDraft}
                />
                <div className="mt-5 flex flex-wrap justify-between gap-2">
                    {readingNotes.some((item) => item.page === currentPage) ? (
                        <button
                            className="min-h-11 rounded-xl px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                            onClick={deleteCurrentPageNote}
                            type="button"
                        >
                            Hapus catatan
                        </button>
                    ) : <span />}
                    <div className="flex gap-2">
                        <button
                            className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            onClick={() => setIsNoteDialogOpen(false)}
                            type="button"
                        >
                            Batal
                        </button>
                        <button
                            className="min-h-11 rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white hover:bg-sky-900"
                            onClick={saveCurrentPageNote}
                            type="button"
                        >
                            Simpan
                        </button>
                    </div>
                </div>
            </Modal>
            <Modal
                description="Progres akan ditandai selesai dan disimpan pada akunmu. Kamu tetap dapat membuka kembali buku ini."
                onClose={() => setIsCompletionDialogOpen(false)}
                open={isCompletionDialogOpen}
                title="Tandai buku selesai dibaca?"
            >
                <p className="text-sm leading-6 text-slate-600">{book.title}</p>
                <div className="mt-5 flex flex-wrap justify-end gap-2">
                    <button
                        className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        onClick={() => setIsCompletionDialogOpen(false)}
                        type="button"
                    >
                        Belum selesai
                    </button>
                    <button
                        className="min-h-11 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
                        onClick={confirmCompletion}
                        type="button"
                    >
                        Ya, tandai selesai
                    </button>
                </div>
            </Modal>
        </>
    );
}
