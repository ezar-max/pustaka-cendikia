import { Link, router, usePage } from '@inertiajs/react';
import type { FormEvent, ReactElement, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import LibraryAssistantWidget from '../Components/LibraryAssistantWidget';

type MenuItem = {
    label: string;
    href: string;
    icon?: NavIconName;
};

type MenuGroup = {
    title: string;
    items: MenuItem[];
};

type NavIconName =
    | 'home'
    | 'books'
    | 'history'
    | 'heart'
    | 'chat'
    | 'profile'
    | 'dashboard'
    | 'category'
    | 'users'
    | 'settings'
    | 'activity'
    | 'close';

function NavIcon({ name, className = 'h-5 w-5' }: { name: NavIconName; className?: string }): ReactElement {
    const commonProps = {
        'aria-hidden': true,
        className,
        fill: 'none',
        stroke: 'currentColor',
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        strokeWidth: 1.8,
        viewBox: '0 0 24 24',
    };

    const paths: Record<NavIconName, ReactNode> = {
        home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5M9 21v-7h6v7" /></>,
        books: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V5H6.5A2.5 2.5 0 0 0 4 7.5v12Z" /><path d="M4 19.5v-12M8 7h8" /></>,
        history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
        heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
        chat: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" /><path d="M8 9h8M8 13h5" /></>,
        profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
        dashboard: <><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /></>,
        category: <><rect width="6" height="6" x="4" y="4" rx="1" /><rect width="6" height="6" x="14" y="4" rx="1" /><rect width="6" height="6" x="4" y="14" rx="1" /><rect width="6" height="6" x="14" y="14" rx="1" /></>,
        users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
        settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-2.6V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L7.6 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 6.4 14H6v-2.6h.4A1.7 1.7 0 0 0 8 10.4a1.7 1.7 0 0 0-.3-1.9L7.6 8l1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 12.4 5v-.2H15V5a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 8l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2V14H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
        activity: <><path d="M3 12h4l2-5 4 10 2-5h6" /></>,
        close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    };

    return <svg {...commonProps}>{paths[name]}</svg>;
}

type SharedProps = {
    auth: {
        user: { id: number; username: string; role: string } | null;
    };
    notificationCount: number;
    flash?: { success?: string; status?: string; bookCreated?: string };
};

type LibraryLayoutProps = {
    children: ReactNode;
    role: 'admin' | 'guru' | 'pengguna';
};

const userMenu: MenuItem[] = [
    { label: 'Beranda', href: '/dashboard', icon: 'home' },
    { label: 'Koleksi Buku', href: '/koleksi', icon: 'books' },
    { label: 'Bacaan Saya', href: '/bacaan', icon: 'history' },
    { label: 'Favorit', href: '/favorit', icon: 'heart' },
    { label: 'Chat Admin', href: '/chat-admin', icon: 'chat' },
    { label: 'Chat AI', href: '/chat-ai', icon: 'chat' },
    { label: 'Profil', href: '/profil', icon: 'profile' },
];

const adminMenuGroups: MenuGroup[] = [
    {
        title: 'Ringkasan',
        items: [
            { label: 'Dashboard', href: '/admin/dashboard', icon: 'dashboard' },
            { label: 'Statistik', href: '/admin/statistik', icon: 'activity' },
            { label: 'Ranking Pembaca', href: '/admin/peringkat', icon: 'users' },
        ],
    },
    {
        title: 'Koleksi & Pembaca',
        items: [
            { label: 'Buku', href: '/admin/buku', icon: 'books' },
            { label: 'Kategori', href: '/admin/kategori', icon: 'category' },
            { label: 'Aktivitas Baca', href: '/admin/aktivitas-baca', icon: 'history' },
            { label: 'Pengguna', href: '/admin/pengguna', icon: 'users' },
        ],
    },
    {
        title: 'Komunikasi & Konten',
        items: [
            { label: 'Chat', href: '/admin/chat', icon: 'chat' },
        ],
    },
];

const adminMobileBottomMenu: MenuItem[] = [
    { label: 'Dashboard', href: '/admin/dashboard' },
    { label: 'Buku', href: '/admin/buku' },
    { label: 'Aktivitas Baca', href: '/admin/aktivitas-baca' },
    { label: 'Chat', href: '/admin/chat' },
];

const guruMenuGroups: MenuGroup[] = [
    {
        title: 'Manajemen',
        items: [
            { label: 'Pengguna', href: '/admin/pengguna', icon: 'users' },
        ],
    },
];

const guruMobileBottomMenu: MenuItem[] = [
    { label: 'Pengguna', href: '/admin/pengguna', icon: 'users' },
];

const userFooterMenu: MenuItem[] = [
    { label: 'Beranda', href: '/dashboard', icon: 'home' },
    { label: 'Koleksi', href: '/koleksi', icon: 'books' },
    { label: 'Bacaan', href: '/bacaan', icon: 'history' },
    { label: 'Favorit', href: '/favorit', icon: 'heart' },
];

export default function LibraryLayout({ children, role }: LibraryLayoutProps): ReactElement {
    const { flash, props, url } = usePage<SharedProps>();
    const [menuOpen, setMenuOpen] = useState(false);
    const [search, setSearch] = useState(new URLSearchParams(url.split('?')[1] ?? '').get('q') ?? '');
    const [navbarVisible, setNavbarVisible] = useState(true);
    const [successToast, setSuccessToast] = useState<string | null>(null);
    const successDialogRef = useRef<HTMLDialogElement>(null);
    const profileMenuRef = useRef<HTMLDetailsElement>(null);
    const activePath = url.split('?')[0];
    const isStaff = role !== 'pengguna';
    const landingHref = role === 'guru' ? '/admin/pengguna' : role === 'admin' ? '/admin/dashboard' : '/dashboard';
    const username = props.auth?.user?.username ?? 'Akun';
    const unreadNotifications = props.notificationCount ?? 0;
    const successMessage = typeof flash.bookCreated === 'string'
        ? flash.bookCreated
        : props.flash?.success ?? null;

    useEffect(() => {
        setSearch(new URLSearchParams(url.split('?')[1] ?? '').get('q') ?? '');
        profileMenuRef.current?.removeAttribute('open');
    }, [url]);

    useEffect(() => {
        if (!successMessage) {
            return;
        }

        setSuccessToast(successMessage);
    }, [successMessage]);

    useEffect(() => {
        const dialog = successDialogRef.current;

        if (successToast && dialog && !dialog.open) {
            dialog.showModal();
        }
    }, [successToast]);

    useEffect(() => {
        if (role !== 'pengguna') {
            return;
        }

        let previousScrollY = window.scrollY;

        const handleScroll = (): void => {
            const currentScrollY = window.scrollY;
            const scrollDelta = currentScrollY - previousScrollY;

            if (Math.abs(scrollDelta) < 6) {
                return;
            }

            setNavbarVisible(currentScrollY < 80 || scrollDelta < 0);
            previousScrollY = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, [role]);

    const submitSearch = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        const currentQuery = new URLSearchParams(url.split('?')[1] ?? '');

        router.get(
            '/koleksi',
            {
                q: search,
                category: activePath === '/koleksi' ? currentQuery.get('category') ?? '' : '',
                author: activePath === '/koleksi' ? currentQuery.get('author') ?? '' : '',
                sort: activePath === '/koleksi' ? currentQuery.get('sort') ?? 'newest' : 'newest',
            },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const closeProfileMenu = (): void => {
        profileMenuRef.current?.removeAttribute('open');
    };

    const isActive = (href: string): boolean => {
        if (href.includes('#')) {
            return false;
        }

        const path = href.split('#')[0];
        return activePath === path || (path !== '/dashboard' && activePath.startsWith(`${path}/`));
    };

    const renderNavItem = (item: MenuItem, closeMenu = false): ReactElement => {
        const active = isActive(item.href);

        return (
            <Link
                aria-current={active ? 'page' : undefined}
                className={`group flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                    isStaff
                        ? `min-h-10 ${
                            active
                                ? 'bg-sky-700 text-white shadow-sm'
                                : 'text-slate-600 hover:bg-white hover:text-sky-800'
                        }`
                        : active
                          ? 'bg-white text-sky-950 shadow-sm ring-1 ring-sky-100/80'
                          : 'text-sky-100/80 hover:bg-white/[0.08] hover:text-white'
                }`}
                href={item.href}
                key={item.href}
                onClick={closeMenu ? () => setMenuOpen(false) : undefined}
            >
                {role !== 'admin' && item.icon && (
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        active
                            ? 'bg-sky-100 text-sky-700'
                            : 'text-sky-200/80 group-hover:text-white'
                    }`}>
                        <NavIcon name={item.icon} className="h-[18px] w-[18px]" />
                    </span>
                )}
                <span className="truncate">{item.label}</span>
            </Link>
        );
    };

    const renderNavigation = (closeMenu = false): ReactNode => {
        if (role === 'admin') {
            return (
                <div className="space-y-3">
                    {adminMenuGroups.map((group) => (
                        <div key={group.title}>
                            <p className="px-3 pb-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                                {group.title}
                            </p>
                            <div className="space-y-0.5">
                                {group.items.map((item) => renderNavItem(item, closeMenu))}
                            </div>
                        </div>
                    ))}
                </div>
            );
        }

        if (role === 'guru') {
            return (
                <div className="space-y-3">
                    {guruMenuGroups.map((group) => (
                        <div key={group.title}>
                            <p className="px-3 pb-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                                {group.title}
                            </p>
                            <div className="space-y-0.5">
                                {group.items.map((item) => renderNavItem(item, closeMenu))}
                            </div>
                        </div>
                    ))}
                </div>
            );
        }

        return <div className="space-y-1">{userMenu.map((item) => renderNavItem(item, closeMenu))}</div>;
    };

    const bottomMenu = role === 'admin'
        ? adminMobileBottomMenu
        : role === 'guru' ? guruMobileBottomMenu : userFooterMenu;

    return (
        <div className="school-library-background min-h-dvh">
            <a
                className="sr-only fixed left-4 top-4 z-50 rounded-xl bg-white px-4 py-3 font-semibold text-sky-950 shadow-lg focus:not-sr-only"
                href="#main-content"
            >
                Lewati ke konten utama
            </a>
            {successToast && (
                <dialog
                    aria-describedby="success-dialog-description"
                    aria-labelledby="success-dialog-title"
                    className="success-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-[1.25rem] border border-slate-200 bg-white p-0 text-center shadow-2xl shadow-slate-900/20"
                    onClose={() => setSuccessToast(null)}
                    ref={successDialogRef}
                >
                    <div className="flex flex-col items-center px-6 pb-8 pt-10 sm:px-8">
                        <span aria-hidden="true" className="success-dialog-check-icon flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full border-2 border-emerald-200 text-emerald-600">
                            <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                <path className="success-dialog-checkmark" d="m4.5 12.5 5 5L20 7" />
                            </svg>
                        </span>
                        <h2 className="mt-5 text-base font-bold text-slate-900" id="success-dialog-title">Berhasil!</h2>
                        <p className="mt-2 text-sm leading-5 text-slate-600" id="success-dialog-description">{successToast}</p>
                        <button
                            autoFocus
                            className="mt-5 inline-flex min-h-10 w-40 items-center justify-center gap-1.5 rounded-md bg-green-600 px-4 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                            onClick={() => successDialogRef.current?.close()}
                            type="button"
                        >
                            <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
                                <path d="m5 12 4 4L19 6" />
                            </svg>
                            Tutup
                        </button>
                    </div>
                </dialog>
            )}
            {isStaff && (
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-sky-100 bg-[#f7fbff] px-3 py-4 text-slate-800 shadow-sm lg:flex">
                <Link className="flex items-center gap-2.5 rounded-2xl px-2 py-1.5 transition hover:bg-white" href={landingHref}>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-sky-100">
                        <img alt="" className="h-full w-full rounded-lg object-contain" height={360} src="/images/pustaka-cendikia-logo-360.webp" width={360} />
                    </span>
                    <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold tracking-tight text-sky-950">Pustaka Cendikia</span>
                        <span className="block truncate text-[10px] font-medium text-slate-500">SMK Negeri 1 Gunung Putri</span>
                        <span className="mt-0.5 block text-[10px] font-medium text-slate-500">{role === 'guru' ? 'Panel Guru' : 'Panel Administrasi'}</span>
                    </span>
                </Link>
                <nav aria-label="Menu utama" className="mt-3 flex-1">
                    {renderNavigation()}
                </nav>
                <div className="mt-2 space-y-1 border-t border-sky-100 pt-2">
                    <Link
                        aria-current={isActive('/notifikasi') ? 'page' : undefined}
                        className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-sm font-medium transition-colors ${
                            isActive('/notifikasi')
                                ? 'bg-sky-700 text-white'
                                : 'text-slate-600 hover:bg-white hover:text-sky-800'
                        }`}
                        href="/notifikasi"
                    >
                        <span>Notifikasi</span>
                        <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                                unreadNotifications > 0
                                    ? 'bg-amber-100 text-amber-900 ring-1 ring-inset ring-amber-200'
                                    : isActive('/notifikasi')
                                      ? 'bg-white/15 text-white'
                                      : 'bg-sky-100 text-slate-500'
                            }`}
                        >
                            {unreadNotifications}
                        </span>
                    </Link>
                    <button
                        className="min-h-10 w-full rounded-xl px-3 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-white hover:text-sky-800"
                        onClick={() => router.post('/logout')}
                        type="button"
                    >
                        Keluar
                    </button>
                </div>
            </aside>
            )}

            <div className={isStaff ? 'school-library-background min-h-dvh lg:pl-56' : ''}>
                {isStaff ? (
                <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:hidden">
                    <Link className="flex items-center gap-2.5 font-semibold text-slate-900" href={landingHref}>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-0.5 ring-1 ring-slate-200">
                            <img alt="" className="h-full w-full rounded-md object-contain" height={360} src="/images/pustaka-cendikia-logo-360.webp" width={360} />
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold tracking-tight sm:text-base">Pustaka Cendikia</span>
                            <span className="block truncate text-[10px] font-medium text-slate-500">SMK Negeri 1 Gunung Putri</span>
                        </span>
                    </Link>
                    <button
                        aria-expanded={menuOpen}
                        aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
                        className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
                        onClick={() => setMenuOpen((isOpen) => !isOpen)}
                        type="button"
                    >
                        {menuOpen ? 'Tutup' : 'Menu'}
                    </button>
                </header>
                ) : (
                <header className={`library-user-header sticky top-2 z-20 mx-3 mt-3 rounded-2xl border border-[#DDE8F0] bg-white shadow-[0_6px_20px_rgba(16,46,75,0.06)] transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none sm:top-3 sm:mx-6 lg:mx-auto lg:max-w-[80rem] ${
                    navbarVisible ? 'translate-y-0 opacity-100' : '-translate-y-[calc(100%+1rem)] pointer-events-none opacity-0'
                }`}>
                    <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:flex sm:min-h-16 sm:gap-3 sm:px-6 sm:py-2 lg:px-8">
                        <Link className="col-start-1 row-start-1 flex min-w-0 items-center gap-2 font-semibold text-[#172B3A] sm:order-1 sm:shrink-0 sm:gap-2.5" href="/dashboard">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-[#D8E5EF]">
                                <img alt="" className="h-full w-full rounded-lg object-contain" height={360} src="/images/pustaka-cendikia-logo-360.webp" width={360} />
                            </span>
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold tracking-tight text-[#102E4B] sm:text-base">Pustaka Cendikia</span>
                                <span className="block truncate text-[9px] font-medium leading-4 text-[#71869A] sm:hidden">SMKN 1 Gunung Putri</span>
                                <span className="hidden truncate text-[10px] font-medium leading-4 text-[#71869A] sm:block">Perpustakaan · SMK Negeri 1 Gunung Putri</span>
                            </span>
                        </Link>
                        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:order-2 lg:flex">
                            {userFooterMenu.slice(0, 3).map((item) => (
                                <Link
                                    aria-current={isActive(item.href) ? 'page' : undefined}
                                    className={`inline-flex min-h-10 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168AC1] ${
                                        isActive(item.href)
                                            ? 'bg-[#EAF5FB] text-[#102E4B]'
                                            : 'text-[#64788B] hover:bg-[#F4F7FB] hover:text-[#102E4B]'
                                    }`}
                                    href={item.href}
                                    key={item.href}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                        <form className="col-span-2 row-start-2 mx-auto flex w-full min-w-0 max-w-xl sm:order-2 sm:flex-1 lg:order-3" onSubmit={submitSearch}>
                            <label className="sr-only" htmlFor="global-book-search">Cari buku</label>
                            <div className="relative w-full">
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#71869A]">
                                    <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                        <circle cx="11" cy="11" r="7" />
                                        <path d="m20 20-4-4" />
                                    </svg>
                                </span>
                                <input
                                    className="min-h-11 w-full rounded-xl border border-[#D8E5EF] bg-[#F4F7FB] pl-11 pr-14 text-sm text-[#102E4B] outline-none transition placeholder:text-[#71869A] focus:border-[#168AC1] focus:bg-white focus:ring-4 focus:ring-[#168AC1]/10"
                                    id="global-book-search"
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Cari judul atau penulis..."
                                    type="search"
                                    value={search}
                                />
                                <button
                                    aria-label="Cari buku"
                                    className="absolute inset-y-0 right-0 inline-flex min-h-11 w-11 items-center justify-center rounded-r-xl text-[#168AC1] transition-colors hover:bg-[#EAF5FB] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#168AC1]"
                                    type="submit"
                                >
                                    <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                        <path d="M5 12h14m-6-6 6 6-6 6" />
                                    </svg>
                                </button>
                            </div>
                        </form>
                        <div className="col-start-2 row-start-1 flex shrink-0 items-center gap-2 justify-self-end sm:order-3 lg:order-4">
                            <Link
                                aria-current={isActive('/notifikasi') ? 'page' : undefined}
                                aria-label={`Notifikasi${unreadNotifications > 0 ? `, ${unreadNotifications} belum dibaca` : ''}`}
                                className={`relative flex h-11 w-11 items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168AC1] ${
                                    isActive('/notifikasi')
                                        ? 'border-[#D8E5EF] bg-[#EAF5FB] text-[#102E4B]'
                                        : 'border-transparent text-[#64788B] hover:border-[#D8E5EF] hover:bg-[#F4F7FB] hover:text-[#102E4B]'
                                }`}
                                href="/notifikasi"
                            >
                                <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                                    <path d="M10 21h4" />
                                </svg>
                                {unreadNotifications > 0 && (
                                    <span aria-hidden="true" className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#FFD43B] px-1 text-[10px] font-bold tabular-nums text-[#172B3A]">
                                        {unreadNotifications > 9 ? '9+' : unreadNotifications}
                                    </span>
                                )}
                            </Link>
                            <details className="group relative" ref={profileMenuRef}>
                                <summary
                                    aria-label={`Menu akun ${username}`}
                                    className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl border border-[#D8E5EF] bg-white px-1.5 pr-2 text-[#102E4B] transition-colors hover:bg-[#F4F7FB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168AC1] [&::-webkit-details-marker]:hidden sm:px-2"
                                >
                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF5FB] text-[#102E4B]">
                                        <NavIcon className="h-[18px] w-[18px]" name="profile" />
                                    </span>
                                    <span className="hidden max-w-28 truncate text-sm font-semibold lg:block">{username}</span>
                                    <svg aria-hidden="true" className="hidden h-4 w-4 text-[#718096] transition-transform group-open:rotate-180 lg:block" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                        <path d="m6 9 6 6 6-6" />
                                    </svg>
                                </summary>
                                <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-[#D8E5EF] bg-white p-2 shadow-lg shadow-[#102E4B]/10">
                                    <p className="truncate px-3 py-2 text-xs font-semibold text-[#64788B]">{username}</p>
                                    <Link
                                        aria-current={isActive('/profil') ? 'page' : undefined}
                                        className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[#102E4B] transition-colors hover:bg-[#F4F7FB] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#168AC1]"
                                        href="/profil"
                                        onClick={closeProfileMenu}
                                    >
                                        Profil
                                    </Link>
                                    {role === 'pengguna' && (
                                        <Link
                                            aria-current={isActive('/bacaan') ? 'page' : undefined}
                                            className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[#102E4B] transition-colors hover:bg-[#F4F7FB] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#168AC1]"
                                            href="/bacaan"
                                            onClick={closeProfileMenu}
                                        >
                                            Bacaan Saya
                                        </Link>
                                    )}
                                    <button
                                        className="mt-1 flex min-h-11 w-full items-center rounded-lg border-t border-[#D8E5EF] px-3 pt-1 text-left text-sm font-medium text-[#64788B] transition-colors hover:text-[#102E4B] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#168AC1]"
                                        onClick={() => {
                                            closeProfileMenu();
                                            router.post('/logout');
                                        }}
                                        type="button"
                                    >
                                        Keluar
                                    </button>
                                </div>
                            </details>
                        </div>
                    </div>
                </header>
                )}
                {isStaff && menuOpen && (
                    <div className="fixed inset-x-0 top-16 z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md lg:hidden">
                        <nav aria-label="Menu utama" className="rounded-2xl border border-sky-100 bg-[#f7fbff] p-3.5 text-slate-800 shadow-lg">
                            {renderNavigation(true)}
                            <div className="mt-4 space-y-1 border-t border-sky-100 pt-3">
                                <Link
                                    className="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm text-slate-600 transition-colors hover:bg-white hover:text-sky-800"
                                    href="/notifikasi"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <span>Notifikasi</span>
                                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                                        unreadNotifications > 0 ? 'bg-amber-100 text-amber-900' : 'bg-sky-100 text-slate-500'
                                    }`}>{unreadNotifications}</span>
                                </Link>
                                <button
                                    className="min-h-11 w-full rounded-xl px-3 text-left text-sm font-semibold text-slate-600 transition-colors hover:bg-white hover:text-sky-800"
                                    onClick={() => router.post('/logout')}
                                    type="button"
                                >
                                    Keluar
                                </button>
                            </div>
                        </nav>
                    </div>
                )}
                <div
                    className={`mx-auto min-h-[calc(100dvh-4rem)] px-4 py-6 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-7 sm:py-8 lg:min-h-dvh lg:px-10 lg:py-9 lg:pb-12 ${
                        isStaff ? '' : 'max-w-7xl'
                    }`}
                    id="main-content"
                    tabIndex={-1}
                >
                    {props.flash?.status && (
                        <div
                            className="mx-auto mb-6 flex max-w-7xl items-center gap-3 rounded-xl border border-sky-200/80 border-l-4 border-l-sky-600 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm"
                            role="status"
                        >
                            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-sky-600" />
                            <span>{props.flash.status}</span>
                        </div>
                    )}
                    {children}
                </div>
                <nav
                    aria-label="Navigasi bawah"
                    className={`fixed z-30 transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none ${
                        role === 'admin'
                            ? 'inset-x-0 bottom-0 grid min-h-16 grid-cols-5 border-t border-slate-200/80 bg-white/92 px-1 pb-[env(safe-area-inset-bottom)] shadow-lg shadow-slate-900/5 backdrop-blur-md lg:hidden'
                            : role === 'guru'
                              ? 'inset-x-0 bottom-0 grid min-h-16 grid-cols-2 border-t border-slate-200/80 bg-white/92 px-1 pb-[env(safe-area-inset-bottom)] shadow-lg shadow-slate-900/5 backdrop-blur-md lg:hidden'
                              : 'inset-x-0 bottom-0 grid min-h-16 grid-cols-5 border-t border-[#DDE8F0] bg-white px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(16,46,75,0.07)] lg:hidden'
                    }`}
                >
                    {bottomMenu.map((item) => (
                        <Link
                            aria-label={item.label}
                            aria-current={isActive(item.href) ? 'page' : undefined}
                            className={`relative flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl transition-colors active:scale-95 motion-reduce:transition-none ${
                                isStaff
                                    ? `text-slate-500 hover:text-sky-800 ${isActive(item.href) ? 'text-sky-800' : ''}`
                                    : `text-[#71869A] hover:text-[#102E4B] ${isActive(item.href) ? 'text-[#102E4B]' : ''}`
                            }`}
                            href={item.href}
                            key={item.href}
                        >
                            {role !== 'admin' && item.icon && (
                                <>
                                    <span className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                                        isActive(item.href) ? 'bg-[#EAF5FB] text-[#102E4B]' : ''
                                    }`}>
                                        <NavIcon name={item.icon} className="h-5 w-5" />
                                    </span>
                                    <span className="text-[11px] font-semibold leading-none">{item.label}</span>
                                </>
                            )}
                            {role === 'admin' && <span className="line-clamp-1 text-center text-xs font-semibold">{item.label}</span>}
                        </Link>
                    ))}
                </nav>
            </div>
            {role === 'pengguna' && activePath !== '/chat-ai' && <LibraryAssistantWidget />}
        </div>
    );
}
