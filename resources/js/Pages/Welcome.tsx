import { Head, Link } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import BookCard, { type BookSummary } from '../Components/BookCard';

type WelcomeProps = {
    featuredBooks: BookSummary[];
    totalBooks: number;
    ebookCount: number;
};

const missions = [
    'Memberikan layanan bahan pustaka kepada para pengguna.',
    'Melakukan penambahan koleksi perpustakaan.',
    'Menumbuhkan minat, kemampuan, dan kebiasaan membaca warga sekolah.',
    'Meningkatkan frekuensi kunjungan ke perpustakaan sekolah.',
    'Mengembangkan kemampuan warga sekolah untuk mencari, mengolah, serta memanfaatkan informasi.',
    'Mendidik siswa agar memelihara dan memanfaatkan bahan pustaka secara tepat guna.',
    'Menumbuhkembangkan proses pembelajaran mandiri.',
];

const navigation = [
    { label: 'Koleksi', href: '#koleksi' },
    { label: 'Sambutan', href: '#sambutan' },
    { label: 'Profil', href: '#profil' },
    { label: 'Visi & misi', href: '#visi-misi' },
];

export default function Welcome({ featuredBooks, totalBooks, ebookCount }: WelcomeProps): ReactElement {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Semua');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterIndicator, setFilterIndicator] = useState({ left: 0, width: 0 });
    const [copyStatus, setCopyStatus] = useState('');
    const filterContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let scrollFrame = 0;
        const applyScrollState = (): void => setIsScrolled(window.scrollY > 40);
        const updateScrollState = (): void => {
            if (scrollFrame) {
                return;
            }

            scrollFrame = window.requestAnimationFrame(() => {
                applyScrollState();
                scrollFrame = 0;
            });
        };

        applyScrollState();
        window.addEventListener('scroll', updateScrollState, { passive: true });
        window.addEventListener('resize', updateScrollState, { passive: true });

        let navigationObserver: IntersectionObserver | null = null;

        if ('IntersectionObserver' in window) {
            const navigationSections = Array.from(document.querySelectorAll<HTMLElement>('#koleksi, #sambutan, #profil, #visi-misi'));
            const observer = new IntersectionObserver(
                (entries) => {
                    const visibleSection = entries
                        .filter((entry) => entry.isIntersecting)
                        .sort(
                            (first, second) =>
                                Math.abs(first.boundingClientRect.top - window.innerHeight * 0.35) -
                                Math.abs(second.boundingClientRect.top - window.innerHeight * 0.35),
                        )[0];

                    if (visibleSection) {
                        setActiveSection((visibleSection.target as HTMLElement).id);
                    }
                },
                { rootMargin: '-20% 0px -60% 0px', threshold: 0 },
            );
            navigationObserver = observer;
            navigationSections.forEach((section) => observer.observe(section));
        }

        return () => {
            window.removeEventListener('scroll', updateScrollState);
            window.removeEventListener('resize', updateScrollState);
            window.cancelAnimationFrame(scrollFrame);
            navigationObserver?.disconnect();
        };
    }, []);

    const closeMobileMenu = (): void => setIsMobileMenuOpen(false);
    const categories = ['Semua', ...new Set(featuredBooks.map((book) => book.category))];
    const categorySignature = categories.join('|');
    const normalizedSearchQuery = searchQuery.trim().toLowerCase();
    const visibleBooks = featuredBooks.filter((book) => {
        const matchesCategory = selectedCategory === 'Semua' || book.category === selectedCategory;
        const searchableText = `${book.title} ${book.category} ${book.author ?? ''}`.toLowerCase();

        return matchesCategory && (!normalizedSearchQuery || searchableText.includes(normalizedSearchQuery));
    });
    const copyLibraryNumber = async (): Promise<void> => {
        try {
            await navigator.clipboard.writeText('320102H1000002');
            setCopyStatus('Nomor pokok berhasil disalin.');
        } catch {
            setCopyStatus('Penyalinan otomatis gagal. Silakan pilih nomor pokok untuk menyalinnya.');
        }
    };

    useEffect(() => {
        const container = filterContainerRef.current;

        if (!container) {
            return;
        }

        const updateFilterIndicator = (): void => {
            const activeButton = container.querySelector<HTMLButtonElement>('[aria-pressed="true"]');

            if (activeButton) {
                setFilterIndicator({
                    left: activeButton.offsetLeft,
                    width: activeButton.offsetWidth,
                });
            }
        };

        updateFilterIndicator();
        window.addEventListener('resize', updateFilterIndicator);

        return () => window.removeEventListener('resize', updateFilterIndicator);
    }, [categorySignature, selectedCategory]);

    return (
        <main className="landing-page min-h-screen overflow-x-clip bg-[#f4f9fd] text-slate-900">
            <Head title="Beranda">
                <meta
                    name="description"
                    content="Jelajahi koleksi buku dan e-book Perpustakaan SMK Negeri 1 Gunung Putri. Temukan bacaan inspiratif dan dukung budaya literasi sekolah."
                />
            </Head>

            <header
                className={`landing-navbar fixed left-1/2 top-3 z-40 w-[calc(100%-1.5rem)] max-w-[1160px] -translate-x-1/2 border px-3 py-2 transition-all duration-300 sm:top-5 sm:w-[calc(100%-2rem)] sm:px-5 ${
                    isScrolled
                        ? 'border-white/80 bg-white/85 text-slate-900 shadow-[0_12px_32px_-8px_rgba(11,99,156,0.16)] backdrop-blur-2xl backdrop-saturate-150'
                        : isMobileMenuOpen
                          ? 'border-sky-100 bg-white/95 text-slate-900 shadow-[0_14px_34px_-8px_rgba(4,24,46,0.12)] backdrop-blur-xl'
                          : 'border-transparent bg-transparent text-slate-900 shadow-none backdrop-blur-none'
                } ${isMobileMenuOpen ? 'rounded-[1.5rem]' : 'rounded-full'}`}
            >
                <div className="flex min-h-11 items-center justify-between gap-3">
                    <a aria-label="Pustaka Cendikia, beranda" className="group flex min-w-0 items-center gap-2.5 rounded-xl pl-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 sm:gap-3" href="#beranda">
                        <img
                            alt=""
                            className="h-9 w-9 shrink-0 rounded-[10px] border border-white/50 bg-white object-contain p-0.5 shadow-md transition-transform duration-300 group-hover:scale-105"
                            height={360}
                            src="/images/pustaka-cendikia-logo-360.webp"
                            width={360}
                        />
                        <span className="min-w-0 leading-none">
                            <span className="block truncate text-[13px] font-extrabold tracking-[0.04em] text-slate-900 sm:text-base">
                                PUSTAKA CENDIKIA
                            </span>
                            <span className="mt-1 block text-[9px] font-medium tracking-wide text-sky-800 sm:text-[10px]">
                                E-Library SMKN 1 Gunung Putri
                            </span>
                        </span>
                    </a>

                    <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
                        {navigation.map((item) => (
                            <a
                                aria-current={activeSection === item.href.slice(1) ? 'location' : undefined}
                                className="landing-nav-link rounded-full px-3 py-2 text-[13px] font-medium text-slate-700 transition-colors hover:bg-sky-50 hover:text-sky-800"
                                href={item.href}
                                key={item.href}
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <div className="hidden shrink-0 items-center gap-2 sm:flex">
                        <Link
                            className="landing-button inline-flex min-h-10 items-center justify-center rounded-full border border-sky-200 bg-white px-4 text-xs font-semibold text-sky-800 transition-colors hover:bg-sky-50"
                            href="/login"
                        >
                            Masuk
                        </Link>
                        <Link
                            className="landing-button inline-flex min-h-10 items-center justify-center rounded-full bg-school-blue-deep px-5 text-xs font-bold text-white shadow-md transition-colors hover:bg-sky-800"
                            href="/login"
                        >
                            Masuk
                        </Link>
                    </div>

                    <button
                        aria-controls="mobile-navigation"
                        aria-expanded={isMobileMenuOpen}
                        aria-label={isMobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-900 transition-colors hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:hidden"
                        onClick={() => setIsMobileMenuOpen((open) => !open)}
                        type="button"
                    >
                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24">
                            {isMobileMenuOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
                        </svg>
                    </button>
                </div>

                {isMobileMenuOpen && (
                    <nav aria-label="Navigasi seluler" className="mt-2 border-t border-sky-100/70 py-2 sm:hidden" id="mobile-navigation">
                        <div className="flex flex-col gap-1">
                            {navigation.map((item) => (
                                <a
                                    aria-current={activeSection === item.href.slice(1) ? 'location' : undefined}
                                    className="landing-nav-link flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-sky-600"
                                    href={item.href}
                                    key={item.href}
                                    onClick={closeMobileMenu}
                                >
                                    {item.label}
                                </a>
                            ))}
                            <div className="mt-1 grid grid-cols-2 gap-2 border-t border-sky-100 pt-3">
                                <Link className="landing-button inline-flex min-h-11 items-center justify-center rounded-xl border border-sky-200 bg-white text-sm font-semibold text-sky-800" href="/login">
                                    Masuk
                                </Link>
                                <Link className="landing-button inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-700 text-sm font-semibold text-white" href="/login">
                                    Masuk akun
                                </Link>
                            </div>
                        </div>
                    </nav>
                )}
            </header>

            <nav aria-label="Navigasi cepat seluler" className="landing-mobile-nav sm:hidden">
                {navigation.map((item) => (
                    <a
                        aria-current={activeSection === item.href.slice(1) ? 'location' : undefined}
                        href={item.href}
                        key={item.href}
                    >
                        {item.href === '#koleksi' && (
                            <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></svg>
                        )}
                        {item.href === '#sambutan' && (
                            <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" /><path d="M8 9h8M8 13h5" /></svg>
                        )}
                        {item.href === '#profil' && (
                            <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
                        )}
                        {item.href === '#visi-misi' && (
                            <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></svg>
                        )}
                        <span>{item.label}</span>
                    </a>
                ))}
            </nav>

            <section className="landing-hero relative overflow-hidden px-5 pb-8 pt-24 text-school-ink sm:px-8 sm:pb-10 sm:pt-28 lg:px-14" id="beranda">
                <span aria-hidden="true" className="landing-hero-ornament" />
                <div className="relative z-10 mx-auto grid w-full max-w-[1200px] items-center gap-8 md:grid-cols-[1fr_0.95fr] md:gap-10 lg:gap-16">
                    <div className="landing-hero-content max-w-xl">
                        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-school-blue-deep sm:text-sm">
                            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-school-yellow" />
                            Perpustakaan SMK Negeri 1 Gunung Putri
                        </p>
                        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                            Selamat datang di <span className="text-school-blue-deep">Pustaka Cendikia</span>
                        </h1>
                        <p className="mt-4 text-base font-semibold leading-7 text-slate-700 sm:text-lg">
                            “Membaca membuka banyak kemungkinan.”
                        </p>
                        <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
                            Temukan bacaan digital untuk menemani belajar, memperluas wawasan, dan menumbuhkan kebiasaan literasi.
                        </p>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                            <Link
                                className="landing-button inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-school-blue-deep px-5 text-sm font-bold text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-school-blue-deep active:scale-[0.99] motion-reduce:transition-none"
                                href="/bacaan"
                            >
                                Bacaan Saya
                                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M5 12h14m-6-6 6 6-6 6" />
                                </svg>
                            </Link>
                            <a
                                className="landing-button inline-flex min-h-12 items-center justify-center rounded-xl border border-sky-200 bg-white px-5 text-sm font-semibold text-school-blue-deep transition-colors hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-school-blue-deep active:scale-[0.99] motion-reduce:transition-none"
                                href="#koleksi"
                            >
                                Jelajahi koleksi
                            </a>
                        </div>
                    </div>

                    <div className="relative min-w-0 md:mb-12">
                        <div
                            aria-label="Suasana perpustakaan SMK Negeri 1 Gunung Putri"
                            className="landing-school-photo relative flex h-48 items-end overflow-hidden rounded-[1.5rem] border border-white shadow-lg sm:h-56 md:h-64 lg:h-72"
                            role="img"
                        >
                            <div className="relative z-10 p-4 sm:p-6">
                                <span className="inline-flex min-h-8 items-center rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                                    Perpustakaan sekolah
                                </span>
                                <p className="mt-2 text-base font-bold text-white sm:text-lg">SMK Negeri 1 Gunung Putri</p>
                            </div>
                        </div>
                        <article className="landing-continue-card relative z-20 mx-3 -mt-6 flex items-center justify-between gap-3 p-4 sm:mx-5 sm:p-5 md:absolute md:-bottom-1 md:left-[-2rem] md:mx-0 md:mt-0 md:w-[88%] lg:left-[-2.5rem]">
                            <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-school-blue-deep">Ruang baca digital</p>
                                <h2 className="mt-1 text-base font-bold text-slate-900 sm:text-lg">Lanjutkan membaca</h2>
                                <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm">
                                    Buka Bacaan Saya untuk melihat progres dan memilih bacaan berikutnya.
                                </p>
                            </div>
                            <Link
                                aria-label="Buka Bacaan Saya"
                                className="landing-button inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-school-blue-deep px-3 text-xs font-bold text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-school-blue-deep motion-reduce:transition-none sm:px-4 sm:text-sm"
                                href="/bacaan"
                            >
                                <span className="hidden sm:inline">Bacaan Saya</span>
                                <span className="sm:hidden">Buka</span>
                                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M5 12h14m-6-6 6 6-6 6" />
                                </svg>
                            </Link>
                        </article>
                    </div>
                </div>
            </section>

            <section aria-label="Statistik perpustakaan" className="border-t border-sky-100 bg-white px-5 py-4 sm:px-8 sm:py-5 lg:px-14">
                <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-3 sm:gap-4">
                    <article className="flex min-w-0 items-center gap-3 rounded-xl border border-sky-100 bg-school-paper px-3 py-3 sm:gap-4 sm:px-4">
                        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sky-100 text-school-blue-deep">
                            <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                            </svg>
                        </span>
                        <div className="min-w-0">
                            <p className="text-lg font-extrabold leading-tight text-slate-900">{totalBooks.toLocaleString('id-ID')}</p>
                            <p className="mt-1 text-xs leading-4 text-slate-600">Judul dalam koleksi</p>
                        </div>
                    </article>
                    <article className="flex min-w-0 items-center gap-3 rounded-xl border border-sky-100 bg-school-paper px-3 py-3 sm:gap-4 sm:px-4">
                        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sky-100 text-school-blue-deep">
                            <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v18H7.5A2.5 2.5 0 0 0 5 22Z" />
                                <path d="M5 4.5v15A2.5 2.5 0 0 1 7.5 17H20" />
                            </svg>
                        </span>
                        <div className="min-w-0">
                            <p className="text-lg font-extrabold leading-tight text-slate-900">{ebookCount.toLocaleString('id-ID')}</p>
                            <p className="mt-1 text-xs leading-4 text-slate-600">E-book siap dibaca</p>
                        </div>
                    </article>
                </div>
            </section>

            <section className="landing-scroll-section landing-collection-section border-t border-sky-200/70 px-5 py-12 sm:px-8 sm:py-14 lg:px-14 lg:py-16" id="koleksi">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
                        <div className="min-w-0">
                            <span className="landing-editorial-label">Koleksi digital</span>
                            <p className="landing-section-kicker mt-3 block text-xs font-bold uppercase tracking-[0.14em] text-sky-700">Baca langsung di browser</p>
                            <h2 className="landing-section-title mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                                Bacaan untuk dijelajahi
                            </h2>
                        </div>
                        <Link className="landing-button inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-school-blue-deep transition-colors hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-school-blue-deep sm:px-3 sm:text-sm" href="/koleksi">
                            Lihat semua
                            <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                <path d="M5 12h14m-6-6 6 6-6 6" />
                            </svg>
                        </Link>
                    </div>
                    {featuredBooks.length > 0 && (
                        <form
                            className="mb-5 max-w-lg"
                            onSubmit={(event) => event.preventDefault()}
                            role="search"
                        >
                            <label className="sr-only" htmlFor="collection-book-search">Cari buku di koleksi</label>
                            <div className="flex min-h-12 items-center gap-2 rounded-xl border border-sky-200 bg-white p-1.5 pl-3 shadow-sm focus-within:border-school-blue-deep focus-within:ring-2 focus-within:ring-sky-100">
                                <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-slate-500" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="m20 20-4-4" />
                                </svg>
                                <input
                                    autoComplete="off"
                                    className="min-w-0 flex-1 bg-transparent py-2 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus-visible:ring-0"
                                    id="collection-book-search"
                                    onChange={(event) => setSearchQuery(event.target.value)}
                                    placeholder="Cari judul, penulis, atau kategori"
                                    type="search"
                                    value={searchQuery}
                                />
                                <button className="landing-button inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-school-blue-deep px-4 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-school-blue-deep motion-reduce:transition-none" type="submit">
                                    Cari
                                </button>
                            </div>
                        </form>
                    )}
                    {categories.length > 1 && (
                        <div aria-label="Filter kategori koleksi" className="landing-category-filters relative mb-6 flex gap-2" ref={filterContainerRef} role="group">
                        <span
                            aria-hidden="true"
                            className="landing-category-indicator"
                            style={{
                                transform: `translateX(${filterIndicator.left}px)`,
                                width: `${filterIndicator.width}px`,
                            }}
                        />
                        {categories.map((category) => (
                            <button
                                aria-pressed={selectedCategory === category}
                                className={`landing-category-chip landing-button relative z-10 min-h-11 rounded-full border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                                    selectedCategory === category
                                        ? 'border-transparent bg-transparent text-white'
                                        : 'border-sky-200 bg-white text-sky-800 hover:border-sky-400 hover:bg-sky-50'
                                }`}
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                type="button"
                            >
                                {category}
                            </button>
                        ))}
                        </div>
                    )}
                    {featuredBooks.length > 0 && visibleBooks.length > 0 ? (
                        <div aria-label="Daftar buku koleksi" className="landing-book-list grid grid-cols-2 items-stretch gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4" tabIndex={0}>
                            {visibleBooks.slice(0, 8).map((book) => (
                                <BookCard book={book} key={book.id} variant="landing" />
                            ))}
                        </div>
                    ) : featuredBooks.length > 0 ? (
                        <div className="landing-empty-state rounded-2xl border border-sky-200 bg-white px-5 py-8 text-center text-slate-700 sm:px-8">
                            <h3 className="font-bold text-slate-900">Tidak ada buku yang sesuai</h3>
                            <p className="mt-2 text-sm text-slate-600">Coba kata kunci atau kategori lain untuk melihat koleksi.</p>
                        </div>
                    ) : (
                        <div className="landing-empty-state rounded-2xl border border-sky-200 bg-white px-5 py-8 text-center text-slate-700 sm:px-8">
                            <h3 className="font-bold text-slate-900">Koleksi ebook sedang disiapkan</h3>
                            <p className="mt-2 text-sm text-slate-600">Silakan kembali lagi untuk melihat buku yang tersedia.</p>
                        </div>
                    )}
                    <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-5 text-slate-800 shadow-sm sm:flex-row sm:items-center sm:px-7">
                        <div>
                            <h3 className="font-bold text-slate-900">Siap memulai perjalanan membaca?</h3>
                            <p className="mt-1 text-sm leading-6 text-slate-600">Masuk atau daftar sebagai anggota untuk membuka ebook.</p>
                        </div>
                        <Link className="landing-button inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-school-blue-deep px-5 text-sm font-bold text-white transition-colors hover:bg-sky-800 active:scale-[0.98] motion-reduce:transition-none sm:w-auto" href="/login">
                            Masuk dan membaca
                        </Link>
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section landing-about-section relative px-5 py-12 sm:px-8 sm:py-14 lg:px-14 lg:py-16" id="tentang">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
                        <div>
                            <span className="landing-editorial-label">Tentang perpustakaan</span>
                            <p className="landing-section-kicker mt-3 block text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Ruang tumbuh warga sekolah</p>
                            <h2 className="landing-section-title mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">Belajar, membaca, bertumbuh.</h2>
                        </div>
                        <p className="max-w-md text-sm leading-6 text-sky-100">
                            Satu ruang digital untuk membantu warga sekolah menemukan bahan bacaan dan mengembangkan kebiasaan belajar.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
                        {[
                            { number: '01', title: 'Koleksi bacaan', description: 'Jelajahi bahan pustaka untuk berbagai minat dan kebutuhan belajar.', icon: 'book' },
                            { number: '02', title: 'Lebih praktis', description: 'Temukan informasi koleksi dan layanan perpustakaan dengan mudah.', icon: 'search' },
                            { number: '03', title: 'Ruang belajar', description: 'Dukung pembelajaran mandiri melalui sumber informasi yang bermanfaat.', icon: 'light' },
                            { number: '04', title: 'Warga sekolah', description: 'Layanan perpustakaan untuk peserta didik, guru, dan warga sekolah.', icon: 'people' },
                        ].map((item, index) => (
                            <article className={`landing-info-card landing-feature-card landing-feature-card-${index + 1} group rounded-[20px] border border-sky-200/80 p-5 transition duration-300 sm:p-6 ${index === 0 ? 'lg:col-span-2 lg:row-span-2' : index === 1 ? 'lg:col-span-2' : ''}`} key={item.number}>
                                <div className="flex items-center justify-between">
                                    <span className="landing-feature-icon flex h-11 w-11 items-center justify-center rounded-[14px] border border-sky-200 bg-sky-100 text-sky-800">
                                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                            {item.icon === 'book' && <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>}
                                            {item.icon === 'search' && <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>}
                                            {item.icon === 'light' && <><path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.75c.6.4 1 1 1 1.75h6c0-.75.4-1.35 1-1.75A7 7 0 0 0 12 2Z" /></>}
                                            {item.icon === 'people' && <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>}
                                        </svg>
                                    </span>
                                    <span className="text-xs font-bold tracking-[0.14em] text-amber-200">{item.number}</span>
                                </div>
                                    <h3 className="mt-5 text-base font-bold text-white">{item.title}</h3>
                                    <p className="mt-2 text-sm leading-6 text-sky-100">{item.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section landing-sambutan-section relative border-t border-white/10 bg-[#062a4a] px-5 py-14 sm:px-8 sm:py-18 lg:px-14 lg:py-20" id="sambutan">
                <div aria-hidden="true" className="landing-sambutan-light landing-sambutan-light-blue" />
                <div aria-hidden="true" className="landing-sambutan-light landing-sambutan-light-yellow" />
                <svg aria-hidden="true" className="landing-sambutan-book-mark absolute right-0 top-0 h-64 w-64 sm:h-80 sm:w-80" fill="none" viewBox="0 0 240 240">
                    <path d="M25 62c28-12 57-10 88 8v126c-31-18-60-20-88-8V62Z" />
                    <path d="M215 62c-28-12-57-10-88 8v126c31-18 60-20 88-8V62Z" />
                    <path d="M113 70v126m-73-105c19-5 38-3 56 6m-56 16c19-5 38-3 56 6m104-28c-19-5-38-3-56 6m56 16c-19-5-38-3-56 6" />
                </svg>
                <div className="landing-scroll-content relative z-10 mx-auto grid w-full max-w-[1380px] gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-12">
                    <figure className="landing-sambutan-card landing-sambutan-glass mx-auto w-full max-w-md rounded-[20px] p-3.5 sm:p-5">
                        <div className="landing-sambutan-orbit-stage relative flex aspect-square items-center justify-center overflow-hidden rounded-[14px]">
                            <span aria-hidden="true" className="landing-sambutan-orbit landing-sambutan-orbit-outer" />
                            <span aria-hidden="true" className="landing-sambutan-orbit landing-sambutan-orbit-inner" />
                            <div className="relative z-10 flex h-44 w-44 items-center justify-center rounded-full bg-white p-7 shadow-[0_18px_45px_-20px_rgba(2,6,23,0.6)] sm:h-52 sm:w-52 sm:p-9">
                                <img alt="Logo Pustaka Cendikia sebagai cadangan foto kepala sekolah" className="h-full w-full object-contain" height={360} loading="lazy" src="/images/pustaka-cendikia-logo-360.webp" width={360} />
                            </div>
                        </div>
                        <figcaption className="px-2 pb-2 pt-5 sm:px-3">
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-100">Sambutan kepala sekolah</p>
                            <p className="mt-2 text-lg font-bold text-white">Kurniawan, S.Pd., M.Pd.</p>
                            <p className="mt-1 text-sm text-sky-100">Kepala SMKN 1 Gunung Putri</p>
                        </figcaption>
                    </figure>
                    <div className="landing-sambutan-copy">
                        <p className="landing-section-kicker text-xs font-bold uppercase tracking-[0.16em] text-sky-100">Kata pengantar</p>
                        <h2 className="landing-section-title landing-sambutan-title mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                            Sambutan Kepala <span className="landing-sambutan-highlight">SMKN 1 Gunung Putri</span>
                        </h2>
                        <div className="landing-sambutan-quote relative mt-6 rounded-[22px] border border-sky-200/20 p-5 text-sm leading-7 text-sky-50 shadow-[0_20px_50px_-24px_rgba(2,6,23,0.45)] sm:p-7 sm:text-base">
                            <span aria-hidden="true" className="landing-sambutan-quote-mark">“</span>
                            <div className="relative border-l-4 border-amber-400 pl-5">
                                <p>
                                    Puji syukur ke hadirat Tuhan Yang Maha Esa atas rahmat dan karunia-Nya sehingga E-Library SMKN 1 Gunung Putri dapat hadir sebagai salah satu sarana pendukung peningkatan kualitas pendidikan dan budaya literasi di lingkungan sekolah. Kehadiran perpustakaan digital ini merupakan langkah nyata dalam beradaptasi dengan perkembangan teknologi informasi serta menghadirkan sumber belajar yang mudah diakses, efektif, dan fleksibel tanpa terbatas ruang dan waktu.
                                </p>
                                <p>
                                    E-Library ini diharapkan menjadi pusat sumber belajar digital bagi peserta didik, guru, dan seluruh warga sekolah dalam memperoleh berbagai referensi, bahan bacaan, serta informasi yang bermanfaat. Lebih dari sekadar fasilitas teknologi, E-Library diharapkan mampu menumbuhkan minat baca, meningkatkan kemampuan literasi digital, memperluas wawasan, serta membangun kemandirian belajar dan budaya belajar sepanjang hayat.
                                </p>
                                <p>
                                    Kami mengajak seluruh warga SMKN 1 Gunung Putri untuk memanfaatkan E-Library ini secara optimal dan bertanggung jawab sebagai bagian dari upaya mewujudkan pembelajaran yang inovatif, kreatif, dan berkualitas. Semoga kehadiran E-Library dapat menjadi jendela ilmu pengetahuan, sumber inspirasi, serta sarana untuk membentuk generasi yang kompeten, berkarakter, dan siap menghadapi tantangan masa depan.
                                </p>
                            </div>
                        </div>
                        <div className="landing-sambutan-signature mt-6 flex items-start gap-4">
                            <span aria-hidden="true" className="mt-2 h-1 w-12 shrink-0 rounded-full bg-amber-300" />
                            <div>
                                <p className="text-base font-bold text-white sm:text-lg">Kurniawan, S.Pd., M.Pd.</p>
                                <p className="mt-1 text-sm text-sky-100">Kepala SMKN 1 Gunung Putri</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section landing-profile-section border-t border-sky-200/70 px-5 py-14 sm:px-8 sm:py-18 lg:px-14 lg:py-20" id="profil">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="max-w-2xl">
                        <span className="landing-editorial-label">Identitas digital</span>
                        <p className="landing-section-kicker mt-3 block text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Mengenal perpustakaan</p>
                        <h2 className="landing-section-title mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">Profil Pustaka Cendikia</h2>
                        <p className="mt-3 text-base leading-7 text-sky-100">Informasi dan identitas perpustakaan SMK Negeri 1 Gunung Putri.</p>
                    </div>
                    <div className="mt-8 grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[0.75fr_1.25fr]">
                        <figure className="landing-profile-poster relative isolate mx-auto w-full max-w-sm min-w-0 overflow-hidden rounded-[26px] border border-white/30 bg-gradient-to-br from-[#062a4a] via-[#0a6aa1] to-[#1283b3] p-4 shadow-[0_24px_55px_-24px_rgba(8,76,125,0.55)] sm:p-5">
                            <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/20" />
                            <span aria-hidden="true" className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-amber-300/20 blur-3xl" />
                            <div className="relative rounded-[18px] bg-white p-2 shadow-[0_14px_32px_-18px_rgba(2,42,74,0.55)]">
                                <img alt="Poster Pustaka Cendikia dengan logo perpustakaan dan slogan Never Stop Learning" className="h-auto w-full rounded-[12px] object-contain" decoding="async" height={960} loading="lazy" src="/images/pustaka-cendikia-poster.webp" width={768} />
                            </div>
                            <figcaption className="relative flex items-center justify-center gap-2 px-2 pb-1 pt-4 text-center text-sm font-semibold text-white">
                                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-amber-300 shadow-[0_0_14px_rgba(253,224,71,0.8)]" />
                                Pustaka Cendikia · Never Stop Learning
                            </figcaption>
                        </figure>
                        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                            <article className="landing-info-card landing-library-id relative overflow-hidden rounded-[22px] border border-amber-200/30 bg-[#062a4a] p-5 text-white shadow-[0_18px_38px_-16px_rgba(8,76,125,0.38)] sm:col-span-2 sm:p-6">
                                <span aria-hidden="true" className="absolute -right-8 -top-10 h-40 w-40 rounded-full border border-amber-200/20" />
                                <div className="relative flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-sky-100">Nomor Pokok Perpustakaan</p>
                                    <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-amber-200">Identitas digital</span>
                                </div>
                                <button
                                    aria-label="Salin Nomor Pokok Perpustakaan 320102H1000002"
                                    className="landing-button relative mt-3 inline-flex min-h-11 items-center gap-3 rounded-lg text-left text-2xl font-bold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 sm:text-3xl"
                                    onClick={copyLibraryNumber}
                                    type="button"
                                >
                                    320102H1000002
                                    <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-amber-200" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                        <rect height="13" rx="2" width="13" x="8" y="8" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
                                    </svg>
                                </button>
                                <p aria-live="polite" className="relative mt-1 min-h-5 text-xs text-sky-100">{copyStatus || 'Pustaka Cendikia · SMK Negeri 1 Gunung Putri'}</p>
                            </article>
                            <article className="landing-info-card rounded-[20px] border border-sky-200/20 bg-white/10 p-5 text-white shadow-[0_12px_30px_-22px_rgba(8,76,125,0.45)] backdrop-blur-xl sm:col-span-2 sm:p-6">
                                <div className="flex items-center gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-sky-200/20 bg-sky-300/10 text-sky-100">
                                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" />
                                        </svg>
                                    </span>
                                    <h3 className="font-bold text-white">Alamat</h3>
                                </div>
                                <p className="mt-3 text-sm leading-6 text-sky-100">Jl. Barokah No. 6, Desa Wanaherang, Kecamatan Gunungputri, Kabupaten Bogor, Jawa Barat</p>
                            </article>
                            <article className="landing-info-card rounded-[20px] border border-sky-200/20 bg-white/10 p-5 text-white shadow-[0_12px_30px_-22px_rgba(8,76,125,0.45)] backdrop-blur-xl sm:p-6">
                                <div className="flex items-center gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-200/20 bg-amber-300/10 text-amber-200">
                                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                            <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.8L7.7 9.6a16 16 0 0 0 6.7 6.7l1.3-1.3a2 2 0 0 1 1.8-.6l2.8.5a2 2 0 0 1 1.7 2Z" />
                                        </svg>
                                    </span>
                                    <h3 className="font-bold text-white">Kontak</h3>
                                </div>
                                <div className="mt-3 space-y-2 text-sm">
                                    <a className="flex min-h-11 items-center text-sky-100 hover:underline" href="tel:0218673310">021-8673310</a>
                                    <a className="flex min-h-11 items-center break-all text-sky-100 hover:underline" href="mailto:perpustakaansmkn1gnputri@gmail.com">perpustakaansmkn1gnputri@gmail.com</a>
                                </div>
                            </article>
                            <article className="landing-info-card rounded-[20px] border border-sky-200/20 bg-white/10 p-5 text-white shadow-[0_12px_30px_-22px_rgba(8,76,125,0.45)] backdrop-blur-xl sm:p-6">
                                <div className="flex items-center gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-sky-200/20 bg-sky-300/10 text-sky-100">
                                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                            <path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 21v-3h4v3" />
                                        </svg>
                                    </span>
                                    <h3 className="font-bold text-white">Informasi kelembagaan</h3>
                                </div>
                                <dl className="mt-3 space-y-2 text-sm">
                                    <div className="flex justify-between gap-3"><dt className="text-sky-200">Status</dt><dd className="text-right font-medium text-white">Negeri</dd></div>
                                    <div className="flex justify-between gap-3"><dt className="text-sky-200">Tahun berdiri</dt><dd className="text-right font-medium text-white">2023</dd></div>
                                </dl>
                            </article>
                            <article className="landing-info-card rounded-[20px] border border-sky-200/20 bg-white/10 p-5 text-white shadow-[0_12px_30px_-22px_rgba(8,76,125,0.45)] backdrop-blur-xl sm:col-span-2 sm:p-6">
                                <div className="flex items-center gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-200/20 bg-amber-300/10 text-amber-200">
                                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                            <path d="M12 3 4 6v5c0 5.2 3.4 8.5 8 10 4.6-1.5 8-4.8 8-10V6l-8-3Z" /><path d="m9 12 2 2 4-4" />
                                        </svg>
                                    </span>
                                    <div>
                                        <h3 className="font-bold text-white">Kepala perpustakaan</h3>
                                        <p className="mt-1 text-sm text-sky-100">Trian Fitriyani, S.Pd., M.Pd.</p>
                                    </div>
                                </div>
                                <div className="my-4 border-t border-sky-100/20" />
                                <h3 className="font-bold text-white">SK pendirian perpustakaan</h3>
                                <p className="mt-2 break-words text-sm leading-6 text-sky-100">429/Sarpras.03.06/SMKN1GP.Cadisdik.Wil1/VII/2023</p>
                            </article>
                        </div>
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section landing-vision-section border-t border-sky-200/70 px-5 py-14 sm:px-8 sm:py-18 lg:px-14 lg:py-20" id="visi-misi">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="max-w-2xl">
                        <p className="landing-section-kicker text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Arah dan tujuan</p>
                        <h2 className="landing-section-title mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">Visi &amp; misi perpustakaan</h2>
                    </div>
                    <div className="mt-8 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                        <article className="relative flex min-h-full flex-col justify-center overflow-hidden rounded-[20px] border border-sky-400/30 bg-gradient-to-br from-sky-800 via-sky-900 to-sky-950 p-6 text-white shadow-[0_22px_48px_-18px_rgba(8,76,125,0.45)] sm:p-8">
                            <span aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10 bg-sky-300/10" />
                            <p className="relative text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Visi</p>
                            <p className="relative mt-5 font-serif text-xl font-semibold leading-8 sm:text-2xl">
                                Berperan sebagai pusat sumber informasi untuk mewujudkan dan menciptakan insan berprestasi, berbudaya, terampil, dan bertaqwa serta mampu menggali ilmu, pengetahuan, dan teknologi melalui budaya baca.
                            </p>
                        </article>
                        <article className="rounded-[20px] border border-sky-200/20 bg-white/10 p-6 text-white shadow-[0_12px_30px_-10px_rgba(8,76,125,0.12)] backdrop-blur-xl sm:p-8">
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Misi</p>
                            <ol className="landing-mission-list relative mt-5 space-y-4">
                                {missions.map((mission, index) => (
                                    <li className="landing-mission-item flex items-start gap-3 text-sm leading-6 text-sky-100 sm:text-base" key={mission} style={{ transitionDelay: `${index * 70}ms` }}>
                                        {index < missions.length - 1 && <span aria-hidden="true" className="landing-mission-line" />}
                                        <span className="landing-mission-marker mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sky-200/30 bg-sky-300/10 text-xs font-bold text-amber-200">
                                            {index + 1}
                                        </span>
                                        <span>{mission}</span>
                                    </li>
                                ))}
                            </ol>
                        </article>
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section landing-contact-section border-t border-sky-200/70 px-5 py-12 sm:px-8 sm:py-16 lg:px-14" id="kontak">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="landing-cta-panel relative overflow-hidden rounded-[24px] border border-sky-300/30 bg-[#062a4a] p-6 shadow-[0_24px_54px_-20px_rgba(8,76,125,0.4)] sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:p-12">
                        <span aria-hidden="true" className="absolute -right-12 -top-20 h-72 w-72 rounded-full bg-sky-300/15 blur-3xl" />
                        {featuredBooks.length > 0 && (
                            <div aria-hidden="true" className="landing-cta-books">
                                {featuredBooks.slice(0, 2).map((book, index) => (
                                    <div className={`landing-cta-book landing-cta-book-${index + 1}`} key={book.id}>
                                        {book.coverUrl ? (
                                            <img
                                                alt=""
                                                className="h-full w-full rounded-lg object-cover"
                                                decoding="async"
                                                height={180}
                                                loading="lazy"
                                                sizes="180px"
                                                src={book.coverUrl}
                                                srcSet={book.coverSrcSet ?? undefined}
                                                width={120}
                                            />
                                        ) : (
                                            <span className="flex h-full items-end rounded-lg bg-sky-700 p-2 text-[9px] font-bold leading-tight text-white">{book.title}</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="relative z-10 max-w-2xl">
                            <span className="landing-section-kicker inline-flex rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">Pustaka Cendikia</span>
                            <h2 className="landing-section-title mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">Mari tumbuhkan budaya baca bersama.</h2>
                            <p className="mt-3 text-sm leading-6 text-sky-100 sm:text-base">Mulai jelajahi perpustakaan digital dan temukan bacaan yang mendukung perjalanan belajarmu.</p>
                        </div>
                        <div className="relative z-10 mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0">
                            <Link className="landing-button inline-flex min-h-12 items-center justify-center rounded-xl bg-amber-300 px-6 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-amber-200" href="/login">Masuk anggota <span aria-hidden="true" className="ml-2">→</span></Link>
                            <a className="landing-button inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white transition hover:bg-white/20" href="mailto:perpustakaansmkn1gnputri@gmail.com">Hubungi perpustakaan</a>
                        </div>
                    </div>

                </div>
            </section>

            {isScrolled && (
                <a aria-label="Kembali ke atas" className="landing-button landing-back-to-top" href="#beranda">
                    <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="m18 15-6-6-6 6" />
                    </svg>
                </a>
            )}
        </main>
    );
}
