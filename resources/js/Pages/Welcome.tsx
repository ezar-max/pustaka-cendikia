import { Head, Link } from '@inertiajs/react';
import { useEffect, useState, type ReactElement } from 'react';

const featuredBooks = [
    { title: 'Laut Bercerita', author: 'Leila S. Chudori', category: 'Fiksi', color: 'from-sky-100 via-white to-sky-300' },
    { title: 'Filosofi Teras', author: 'Henry Manampiring', category: 'Pengembangan Diri', color: 'from-sky-100 via-white to-sky-200' },
    { title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', category: 'Sastra', color: 'from-sky-50 via-white to-sky-200' },
    { title: 'Atomic Habits', author: 'James Clear', category: 'Pengembangan Diri', color: 'from-slate-200 via-stone-50 to-slate-300' },
];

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

export default function Welcome(): ReactElement {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const updateNavbar = (): void => setIsScrolled(window.scrollY > 40);

        updateNavbar();
        window.addEventListener('scroll', updateNavbar, { passive: true });

        return () => window.removeEventListener('scroll', updateNavbar);
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        const sections = document.querySelectorAll<HTMLElement>('.landing-scroll-section');
        const revealSelector = [
            '.landing-scroll-content .landing-outline-word',
            '.landing-scroll-content h1',
            '.landing-scroll-content h2',
            '.landing-scroll-content h3',
            '.landing-scroll-content p',
            '.landing-scroll-content a',
            '.landing-scroll-content figure',
            '.landing-scroll-content article',
            '.landing-scroll-content li',
            '.landing-scroll-content [data-reveal-item]',
        ].join(', ');
        const revealItemsBySection = new Map<Element, HTMLElement[]>();
        let previousScrollY = window.scrollY;
        let scrollDirection: 'down' | 'up' = 'down';

        root.classList.add('landing-scroll-snap');

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
            return () => root.classList.remove('landing-scroll-snap');
        }

        const updateScrollDirection = (): void => {
            const currentScrollY = window.scrollY;

            if (currentScrollY !== previousScrollY) {
                scrollDirection = currentScrollY > previousScrollY ? 'down' : 'up';
                previousScrollY = currentScrollY;
            }
        };
        const updateRevealDelays = (items: HTMLElement[], reverse: boolean): void => {
            items.forEach((item, index) => {
                const staggerIndex = reverse ? items.length - index - 1 : index;

                item.style.setProperty('--landing-reveal-delay', `${Math.min(staggerIndex * 36, 288)}ms`);
            });
        };

        window.addEventListener('scroll', updateScrollDirection, { passive: true });

        const verticalInset = Math.min(160, Math.floor(window.innerHeight / 4));
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const section = entry.target;
                const revealItems = revealItemsBySection.get(section) ?? [];

                if (entry.isIntersecting) {
                    if (section.classList.contains('landing-section-active')) {
                        return;
                    }

                    section.setAttribute('data-scroll-direction', scrollDirection);
                    section.classList.remove('landing-section-exiting');
                    section.classList.add('landing-section-active');
                    updateRevealDelays(revealItems, scrollDirection === 'up');
                } else if (section.classList.contains('landing-section-active')) {
                    section.setAttribute('data-scroll-direction', scrollDirection);
                    section.classList.remove('landing-section-active');
                    section.classList.add('landing-section-exiting');
                    updateRevealDelays(revealItems, scrollDirection === 'up');
                }
            });
        }, { rootMargin: `-${verticalInset}px 0px -${verticalInset}px 0px`, threshold: 0 });

        sections.forEach((section) => {
            const revealItems = Array.from(section.querySelectorAll<HTMLElement>(revealSelector));

            revealItems.forEach((item) => item.classList.add('landing-reveal-item'));
            revealItemsBySection.set(section, revealItems);
            observer.observe(section);
        });

        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', updateScrollDirection);
            root.classList.remove('landing-scroll-snap');
        };
    }, []);

    const closeMobileMenu = (): void => setIsMobileMenuOpen(false);

    return (
        <main className="landing-page min-h-screen overflow-x-clip bg-[#f4f9fd] text-slate-900">
            <Head title="Beranda" />

            <header
                className={`landing-navbar fixed left-1/2 top-3 z-40 w-[calc(100%-1.5rem)] max-w-[1160px] -translate-x-1/2 border px-3 py-2 transition-all duration-300 sm:top-5 sm:w-[calc(100%-2rem)] sm:px-5 ${
                    isScrolled
                        ? 'border-white/60 bg-white/65 text-slate-900 shadow-[0_12px_32px_-8px_rgba(11,99,156,0.16)] backdrop-blur-2xl backdrop-saturate-150'
                        : isMobileMenuOpen
                          ? 'border-white/25 bg-sky-950/85 text-white shadow-[0_14px_34px_-8px_rgba(4,24,46,0.35)] backdrop-blur-xl'
                          : 'border-transparent bg-transparent text-white shadow-none backdrop-blur-none'
                } ${isMobileMenuOpen ? 'rounded-[1.5rem]' : 'rounded-full'}`}
            >
                <div className="flex min-h-11 items-center justify-between gap-3">
                    <a aria-label="Pustaka Cendikia, beranda" className="group flex min-w-0 items-center gap-2.5 rounded-xl pl-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 sm:gap-3" href="#beranda">
                        <img
                            alt=""
                            className="h-9 w-9 shrink-0 rounded-[10px] border border-white/50 bg-white object-contain p-0.5 shadow-md transition-transform duration-300 group-hover:scale-105"
                            src="/images/pustaka-cendikia-logo.jpeg"
                        />
                        <span className="min-w-0 leading-none">
                            <span className={`block truncate text-[13px] font-extrabold tracking-[0.04em] sm:text-base ${isScrolled ? 'text-slate-900' : 'text-white'}`}>
                                PUSTAKA CENDIKIA
                            </span>
                            <span className={`mt-1 hidden text-[10px] font-medium tracking-wide sm:block ${isScrolled ? 'text-sky-800' : 'text-sky-100'}`}>
                                E-Library SMKN 1 Gunung Putri
                            </span>
                        </span>
                    </a>

                    <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
                        {navigation.map((item) => (
                            <a
                                className={`rounded-full px-3 py-2 text-[13px] font-medium transition-colors ${
                                    isScrolled ? 'text-slate-700 hover:bg-sky-50 hover:text-sky-800' : 'text-white/90 hover:bg-white/15 hover:text-white'
                                }`}
                                href={item.href}
                                key={item.href}
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <div className="hidden shrink-0 items-center gap-2 sm:flex">
                        <Link
                            className={`inline-flex min-h-10 items-center justify-center rounded-full border px-4 text-xs font-semibold transition-colors ${
                                isScrolled
                                    ? 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'
                                    : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                            }`}
                            href="/login"
                        >
                            Masuk
                        </Link>
                        <Link
                            className={`inline-flex min-h-10 items-center justify-center rounded-full px-5 text-xs font-bold shadow-md transition-colors ${
                                isScrolled ? 'bg-sky-700 text-white hover:bg-sky-800' : 'bg-white text-sky-800 hover:bg-sky-100'
                            }`}
                            href="/register"
                        >
                            Daftar
                        </Link>
                    </div>

                    <button
                        aria-controls="mobile-navigation"
                        aria-expanded={isMobileMenuOpen}
                        aria-label={isMobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:hidden ${
                            isScrolled ? 'text-slate-900 hover:bg-sky-50' : 'text-white hover:bg-white/15'
                        }`}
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
                                    className={`flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline-2 ${
                                        isScrolled ? 'text-slate-700 hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-sky-600' : 'text-white hover:bg-white/15 hover:text-white focus-visible:outline-white'
                                    }`}
                                    href={item.href}
                                    key={item.href}
                                    onClick={closeMobileMenu}
                                >
                                    {item.label}
                                </a>
                            ))}
                            <div className="mt-1 grid grid-cols-2 gap-2 border-t border-sky-100 pt-3">
                                <Link className="inline-flex min-h-11 items-center justify-center rounded-xl border border-sky-200 bg-white text-sm font-semibold text-sky-800" href="/login">
                                    Masuk
                                </Link>
                                <Link className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-700 text-sm font-semibold text-white" href="/register">
                                    Daftar
                                </Link>
                            </div>
                        </div>
                    </nav>
                )}
            </header>

            <section className="landing-scroll-section landing-hero relative flex min-h-[100svh] flex-col overflow-hidden bg-[#041e38] px-5 text-white sm:px-8 lg:px-14" id="beranda">
                <div aria-hidden="true" className="absolute inset-0">
                    <img
                        alt=""
                        className="landing-hero-image h-full w-full object-cover object-center"
                        fetchPriority="high"
                        onError={(event) => {
                            event.currentTarget.src = 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=2000&q=80';
                        }}
                        src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=2400&q=85"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,30,56,0.72)_0%,rgba(11,99,156,0.52)_48%,rgba(4,30,56,0.88)_100%)]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_55%,rgba(125,211,252,0.2)_0%,rgba(11,99,156,0.12)_40%,transparent_72%)]" />
                </div>

                <div className="landing-scroll-content relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col items-center justify-center text-center">
                    <span aria-hidden="true" className="landing-outline-word block whitespace-nowrap text-[18vw] uppercase sm:text-[15vw] lg:text-[13vw] xl:text-[180px]">
                        PUSTAKA
                    </span>
                    <div className="landing-hero-title -mt-[3.5vw] sm:-mt-[3vw] lg:-mt-[2.4rem]">
                        <h1 className="text-[8vw] font-extrabold uppercase leading-none tracking-[-0.04em] text-white drop-shadow-2xl sm:text-[7vw] lg:text-[6.3vw] xl:text-[82px]">
                            CENDIKIA
                        </h1>
                        <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.35em] text-sky-200 drop-shadow sm:mt-3 sm:text-xs">
                            E-LIBRARY · SMKN 1 GUNUNG PUTRI
                        </p>
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section relative flex min-h-[42rem] items-center overflow-hidden bg-[#041e38] px-5 py-16 text-white sm:px-8 sm:py-20 lg:min-h-[min(760px,100svh)] lg:px-14">
                <div aria-hidden="true" className="absolute inset-0">
                    <img
                        alt=""
                        className="h-full w-full object-cover object-center"
                        loading="lazy"
                        src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=2000&q=80"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,30,56,0.82)_0%,rgba(11,99,156,0.58)_48%,rgba(4,30,56,0.9)_100%)]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_55%,rgba(125,211,252,0.2)_0%,rgba(11,99,156,0.12)_40%,transparent_72%)]" />
                </div>

                <div className="landing-scroll-content relative z-10 mx-auto flex w-full max-w-[1380px] flex-col gap-10 md:px-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
                    <div className="max-w-[510px]">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 backdrop-blur-md" data-reveal-item="">
                            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sky-300" />
                            <span className="text-[11px] font-semibold tracking-wide text-white sm:text-xs">Ruang baca digital warga sekolah</span>
                        </div>
                        <h2 className="text-3xl font-bold leading-[1.14] tracking-tight text-white drop-shadow-md sm:text-4xl">
                            Satu ruang baca,<br className="hidden sm:block" /> banyak jalan menuju masa depan.
                        </h2>
                        <p className="mt-4 max-w-[440px] text-sm leading-6 text-sky-50 sm:text-base sm:leading-7">
                            Temukan bahan bacaan, perluas wawasan, dan lanjutkan perjalanan belajarmu bersama Pustaka Cendikia.
                        </p>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                            <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-sky-800 shadow-xl shadow-sky-950/30 transition hover:-translate-y-0.5 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" href="/register">
                                Mulai membaca <span aria-hidden="true">→</span>
                            </Link>
                            <a className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/35 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" href="#koleksi">
                                Jelajahi koleksi
                            </a>
                        </div>
                        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-white/90 sm:text-sm">
                            <span className="inline-flex items-center gap-2" data-reveal-item=""><span aria-hidden="true" className="text-sky-300">✓</span> Bacaan untuk warga sekolah</span>
                            <span className="inline-flex items-center gap-2" data-reveal-item=""><span aria-hidden="true" className="text-sky-300">✓</span> Akses katalog lebih praktis</span>
                        </div>
                    </div>

                    <div aria-hidden="true" className="relative mx-auto mt-10 hidden h-[250px] w-full max-w-[500px] items-end justify-center md:flex lg:mx-0 lg:mt-0 lg:h-[300px] lg:max-w-[470px]">
                        <div className="absolute bottom-8 left-[4%] flex h-48 w-36 -rotate-6 translate-x-4 flex-col justify-between rounded-[20px] border border-white/70 bg-gradient-to-b from-sky-100/95 to-sky-300/95 p-4 shadow-2xl shadow-sky-950/40 transition duration-300 hover:-translate-y-2 hover:rotate-0" data-reveal-item="">
                            <span className="text-[9px] font-extrabold uppercase tracking-wider text-sky-800">PILIHAN PEMBACA</span>
                            <span className="font-bold leading-snug text-slate-900">Laut Bercerita</span>
                        </div>
                        <div className="relative z-10 flex h-56 w-40 flex-col justify-between rounded-[20px] border border-white bg-gradient-to-b from-white to-sky-100 p-5 shadow-2xl shadow-sky-950/50 transition duration-300 hover:-translate-y-2" data-reveal-item="">
                            <span className="text-[9px] font-extrabold uppercase tracking-wider text-sky-800">BACA KAPAN SAJA</span>
                            <span>
                                <span className="block font-bold leading-snug text-slate-900">Koleksi pilihan</span>
                                <span className="mt-1 block text-[11px] text-slate-600">Buku untuk setiap rasa ingin tahu</span>
                            </span>
                        </div>
                        <div className="absolute bottom-8 right-[4%] flex h-48 w-36 rotate-6 -translate-x-4 flex-col justify-between rounded-[20px] border border-white/70 bg-gradient-to-b from-sky-200/95 to-sky-400/90 p-4 shadow-2xl shadow-sky-950/40 transition duration-300 hover:-translate-y-2 hover:rotate-0" data-reveal-item="">
                            <span className="text-[9px] font-extrabold uppercase tracking-wider text-sky-900">JELAJAHI IDE</span>
                            <span className="font-bold leading-snug text-slate-900">Filosofi Teras</span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section relative bg-[#f4f9fd] px-5 py-14 sm:px-8 sm:py-18 lg:px-14 lg:py-20" id="tentang">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">Belajar, membaca, bertumbuh.</h2>
                        </div>
                        <p className="max-w-md text-sm leading-6 text-slate-600">
                            Satu ruang digital untuk membantu warga sekolah menemukan bahan bacaan dan mengembangkan kebiasaan belajar.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            { number: '01', title: 'Koleksi bacaan', description: 'Jelajahi bahan pustaka untuk berbagai minat dan kebutuhan belajar.', icon: 'book' },
                            { number: '02', title: 'Lebih praktis', description: 'Temukan informasi koleksi dan layanan perpustakaan dengan mudah.', icon: 'search' },
                            { number: '03', title: 'Ruang belajar', description: 'Dukung pembelajaran mandiri melalui sumber informasi yang bermanfaat.', icon: 'light' },
                            { number: '04', title: 'Warga sekolah', description: 'Layanan perpustakaan untuk peserta didik, guru, dan warga sekolah.', icon: 'people' },
                        ].map((item) => (
                            <article className="landing-info-card group rounded-[20px] border border-sky-200/80 bg-gradient-to-br from-white to-sky-50 p-5 shadow-[0_12px_30px_-10px_rgba(8,76,125,0.12)] transition duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-[0_20px_40px_-14px_rgba(8,76,125,0.2)] sm:p-6" key={item.number}>
                                <div className="flex items-center justify-between">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-sky-200 bg-sky-100 text-sky-800">
                                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                            {item.icon === 'book' && <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>}
                                            {item.icon === 'search' && <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>}
                                            {item.icon === 'light' && <><path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.75c.6.4 1 1 1 1.75h6c0-.75.4-1.35 1-1.75A7 7 0 0 0 12 2Z" /></>}
                                            {item.icon === 'people' && <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>}
                                        </svg>
                                    </span>
                                    <span className="text-xs font-bold tracking-[0.14em] text-sky-700/70">{item.number}</span>
                                </div>
                                <h3 className="mt-5 text-base font-bold text-slate-950">{item.title}</h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section border-t border-sky-200/70 bg-[#eaf4fc] px-5 py-14 sm:px-8 sm:py-18 lg:px-14 lg:py-20" id="koleksi">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="mb-8 flex flex-col gap-3 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">Pilihan bacaan untukmu</h2>
                        </div>
                        <p className="max-w-md text-sm leading-6 text-slate-600">Cerita, gagasan, dan pengetahuan baru menunggu untuk ditemukan.</p>
                    </div>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                        {featuredBooks.map((book, index) => (
                            <article className="group min-w-0 rounded-[20px] border border-sky-200/80 bg-gradient-to-br from-white to-sky-50 p-3.5 shadow-[0_12px_30px_-10px_rgba(8,76,125,0.12)] transition duration-300 hover:-translate-y-1.5 hover:border-sky-300 hover:shadow-[0_22px_44px_-14px_rgba(8,76,125,0.24)] sm:p-4" key={book.title}>
                                <div className={`relative flex aspect-[4/5] items-end overflow-hidden rounded-[14px] bg-gradient-to-br p-5 sm:p-6 ${book.color}`}>
                                    <span aria-hidden="true" className="absolute -right-7 -top-7 h-28 w-28 rounded-full border border-white/70 bg-white/25 transition-transform duration-500 group-hover:scale-125" />
                                    <span aria-hidden="true" className="absolute right-5 top-6 h-16 w-16 rounded-full border border-white/60" />
                                    <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-sky-900 backdrop-blur">
                                        {book.category}
                                    </span>
                                    <div className="relative">
                                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-700/80">Pustaka Cendikia · {String(index + 1).padStart(2, '0')}</span>
                                        <h3 className="mt-2 text-xl font-extrabold leading-tight text-slate-950 sm:text-2xl">{book.title}</h3>
                                        <p className="mt-2 text-xs font-medium text-slate-700">{book.author}</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-3 px-1 pb-1 pt-4">
                                    <span className="text-xs font-medium text-slate-600">Pilihan bacaan</span>
                                    <a aria-label={`Pelajari tentang ${book.title}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-700 text-white transition group-hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700" href="/login">
                                        <svg aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                            <path d="M5 12h14m-6-6 6 6-6 6" />
                                        </svg>
                                    </a>
                                </div>
                            </article>
                        ))}
                    </div>
                    <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[20px] border border-sky-200 bg-white/90 p-5 shadow-sm sm:flex-row sm:items-center sm:px-7 sm:py-6">
                        <div>
                            <h3 className="font-bold text-slate-950">Siap menemukan bacaan berikutnya?</h3>
                            <p className="mt-1 text-sm leading-6 text-slate-600">Masuk atau buat akun untuk mulai menjelajahi Pustaka Cendikia.</p>
                        </div>
                        <Link className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-sky-700 px-5 text-sm font-bold text-white transition hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:w-auto" href="/register">
                            Jelajahi koleksi <span aria-hidden="true" className="ml-2">→</span>
                        </Link>
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section border-t border-sky-200/70 bg-[#f4f9fd] px-5 py-14 sm:px-8 sm:py-18 lg:px-14 lg:py-20" id="sambutan">
                <div className="landing-scroll-content mx-auto grid w-full max-w-[1380px] gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-12">
                    <figure className="mx-auto w-full max-w-md overflow-hidden rounded-[20px] border border-sky-200/80 bg-gradient-to-br from-white to-sky-50 p-3.5 shadow-[0_18px_40px_-16px_rgba(8,76,125,0.2)] sm:p-5">
                        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-[14px] bg-white p-8 sm:p-10">
                            <img alt="Logo Perpustakaan SMK Negeri 1 Gunung Putri" className="h-full w-full object-contain" loading="lazy" src="/images/pustaka-cendikia-logo.jpeg" />
                        </div>
                        <figcaption className="px-2 pb-2 pt-5 sm:px-3">
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Sambutan kepala sekolah</p>
                            <p className="mt-2 text-lg font-bold text-slate-950">Kurniawan, S.Pd., M.Pd.</p>
                            <p className="mt-1 text-sm text-slate-500">Kepala SMKN 1 Gunung Putri</p>
                        </figcaption>
                    </figure>
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Kata pengantar</p>
                        <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Sambutan Kepala SMKN 1 Gunung Putri</h2>
                        <div className="mt-6 space-y-4 border-l-2 border-sky-600/35 pl-5 text-sm leading-7 text-slate-600 sm:text-base">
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
                        <p className="mt-5 pl-5 text-sm font-semibold text-slate-800">Kepala SMKN 1 Gunung Putri, Kurniawan, S.Pd., M.Pd.</p>
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section border-t border-sky-200/70 bg-[#eaf4fc] px-5 py-14 sm:px-8 sm:py-18 lg:px-14 lg:py-20" id="profil">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="max-w-2xl">
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Mengenal perpustakaan</p>
                        <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Profil Pustaka Cendikia</h2>
                        <p className="mt-3 text-base leading-7 text-slate-600">Informasi dan identitas perpustakaan SMK Negeri 1 Gunung Putri.</p>
                    </div>
                    <div className="mt-8 grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[0.75fr_1.25fr]">
                        <figure className="mx-auto w-full max-w-sm min-w-0 overflow-hidden rounded-[20px] border border-sky-200/80 bg-white p-3.5 shadow-[0_18px_40px_-16px_rgba(8,76,125,0.2)] sm:p-4">
                            <img alt="Poster Pustaka Cendikia dengan logo perpustakaan dan slogan Never Stop Learning" className="h-auto w-full rounded-[14px] object-contain" loading="lazy" src="/images/pustaka-cendikia-poster.jpeg" />
                            <figcaption className="px-2 pb-1 pt-4 text-center text-sm font-semibold text-slate-600">Pustaka Cendikia · Never Stop Learning</figcaption>
                        </figure>
                        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                            <article className="landing-info-card rounded-[20px] border border-sky-200/80 bg-white p-5 sm:col-span-2 sm:p-6">
                                <p className="text-xs font-bold uppercase tracking-[0.14em] text-sky-800">Nomor Pokok Perpustakaan</p>
                                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">320102H1000002</p>
                                <p className="mt-1 text-sm text-slate-500">Pustaka Cendikia · SMK Negeri 1 Gunung Putri</p>
                            </article>
                            <article className="landing-info-card rounded-[20px] border border-sky-200/80 bg-white p-5 sm:col-span-2 sm:p-6">
                                <h3 className="font-bold text-slate-950">Alamat</h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">Jl. Barokah No. 6, Desa Wanaherang, Kecamatan Gunungputri, Kabupaten Bogor, Jawa Barat</p>
                            </article>
                            <article className="landing-info-card rounded-[20px] border border-sky-200/80 bg-white p-5 sm:p-6">
                                <h3 className="font-bold text-slate-950">Kontak</h3>
                                <div className="mt-3 space-y-2 text-sm">
                                    <a className="block text-sky-800 hover:underline" href="tel:0218673310">021-8673310</a>
                                    <a className="block break-all text-sky-800 hover:underline" href="mailto:perpustakaansmkn1gnputri@gmail.com">perpustakaansmkn1gnputri@gmail.com</a>
                                </div>
                            </article>
                            <article className="landing-info-card rounded-[20px] border border-sky-200/80 bg-white p-5 sm:p-6">
                                <h3 className="font-bold text-slate-950">Informasi kelembagaan</h3>
                                <dl className="mt-3 space-y-2 text-sm">
                                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Status</dt><dd className="text-right font-medium text-slate-800">Negeri</dd></div>
                                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Tahun berdiri</dt><dd className="text-right font-medium text-slate-800">2023</dd></div>
                                </dl>
                            </article>
                            <article className="landing-info-card rounded-[20px] border border-sky-200/80 bg-white p-5 sm:col-span-2 sm:p-6">
                                <h3 className="font-bold text-slate-950">Kepala perpustakaan</h3>
                                <p className="mt-2 text-sm text-slate-600">Trian Fitriyani, S.Pd., M.Pd.</p>
                                <h3 className="mt-4 font-bold text-slate-950">SK pendirian perpustakaan</h3>
                                <p className="mt-2 break-words text-sm leading-6 text-slate-600">429/Sarpras.03.06/SMKN1GP.Cadisdik.Wil1/VII/2023</p>
                            </article>
                        </div>
                    </div>
                </div>
            </section>

            <section className="landing-scroll-section border-t border-sky-200/70 bg-[#f4f9fd] px-5 py-14 sm:px-8 sm:py-18 lg:px-14 lg:py-20" id="visi-misi">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="max-w-2xl">
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Arah dan tujuan</p>
                        <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Visi &amp; misi perpustakaan</h2>
                    </div>
                    <div className="mt-8 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                        <article className="relative overflow-hidden rounded-[20px] border border-sky-400/30 bg-gradient-to-br from-sky-800 via-sky-900 to-sky-950 p-6 text-white shadow-[0_22px_48px_-18px_rgba(8,76,125,0.45)] sm:p-8">
                            <span aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10 bg-sky-300/10" />
                            <p className="relative text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Visi</p>
                            <p className="relative mt-5 font-serif text-xl font-semibold leading-8 sm:text-2xl">
                                Berperan sebagai pusat sumber informasi untuk mewujudkan dan menciptakan insan berprestasi, berbudaya, terampil, dan bertaqwa serta mampu menggali ilmu, pengetahuan, dan teknologi melalui budaya baca.
                            </p>
                        </article>
                        <article className="rounded-[20px] border border-sky-200/80 bg-gradient-to-br from-white to-sky-50 p-6 shadow-[0_12px_30px_-10px_rgba(8,76,125,0.12)] sm:p-8">
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Misi</p>
                            <ol className="mt-5 space-y-4">
                                {missions.map((mission, index) => (
                                    <li className="flex items-start gap-3 text-sm leading-6 text-slate-700 sm:text-base" key={mission}>
                                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-sky-100 text-xs font-bold text-sky-800">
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

            <section className="landing-scroll-section border-t border-sky-200/70 bg-[#eaf4fc] px-5 py-12 sm:px-8 sm:py-16 lg:px-14" id="kontak">
                <div className="landing-scroll-content mx-auto max-w-[1380px]">
                    <div className="relative overflow-hidden rounded-[24px] border border-sky-300/30 bg-gradient-to-br from-sky-700 via-sky-800 to-sky-950 p-6 shadow-[0_24px_54px_-20px_rgba(8,76,125,0.4)] sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:p-12">
                        <span aria-hidden="true" className="absolute -right-12 -top-20 h-72 w-72 rounded-full bg-sky-300/15 blur-3xl" />
                        <div className="relative max-w-2xl">
                            <span className="inline-flex rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">Pustaka Cendikia</span>
                            <h2 className="mt-4 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">Mari tumbuhkan budaya baca bersama.</h2>
                            <p className="mt-3 text-sm leading-6 text-sky-100 sm:text-base">Mulai jelajahi perpustakaan digital dan temukan bacaan yang mendukung perjalanan belajarmu.</p>
                        </div>
                        <div className="relative mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0">
                            <Link className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-bold text-sky-800 transition hover:-translate-y-0.5 hover:bg-sky-100" href="/register">Daftar anggota <span aria-hidden="true" className="ml-2">→</span></Link>
                            <a className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white transition hover:bg-white/20" href="mailto:perpustakaansmkn1gnputri@gmail.com">Hubungi perpustakaan</a>
                        </div>
                    </div>

                </div>
            </section>
        </main>
    );
}
