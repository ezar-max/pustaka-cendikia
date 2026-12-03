import { Link, router, usePage } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useState } from 'react';

type MenuItem = {
    label: string;
    href: string;
};

type SharedProps = {
    auth: {
        user: { id: number; username: string; role: string } | null;
    };
    notificationCount: number;
    flash?: { success?: string; status?: string };
};

type LibraryLayoutProps = {
    children: ReactNode;
    role: 'admin' | 'pengguna';
};

const userMenu: MenuItem[] = [
    { label: 'Beranda', href: '/dashboard' },
    { label: 'Koleksi Buku', href: '/dashboard#koleksi' },
    { label: 'Peminjaman', href: '/peminjaman' },
    { label: 'Riwayat', href: '/peminjaman/riwayat' },
    { label: 'Favorit', href: '/favorit' },
    { label: 'Pengumuman', href: '/pengumuman' },
    { label: 'Chat Admin', href: '/chat-admin' },
    { label: 'Chat AI', href: '/chat-ai' },
    { label: 'Profil', href: '/profil' },
];

const adminMenu: MenuItem[] = [
    { label: 'Dashboard', href: '/admin/dashboard' },
    { label: 'Statistik', href: '/admin/statistik' },
    { label: 'Buku', href: '/admin/buku' },
    { label: 'Kategori', href: '/admin/kategori' },
    { label: 'Pengguna', href: '/admin/pengguna' },
    { label: 'Peminjaman', href: '/admin/peminjaman' },
    { label: 'Chat', href: '/admin/chat' },
    { label: 'Pengumuman', href: '/admin/pengumuman' },
    { label: 'Pengaturan', href: '/admin/pengaturan' },
    { label: 'Log Aktivitas', href: '/admin/aktivitas' },
];

export default function LibraryLayout({ children, role }: LibraryLayoutProps): ReactElement {
    const { props, url } = usePage<SharedProps>();
    const [menuOpen, setMenuOpen] = useState(false);
    const menu = role === 'admin' ? adminMenu : userMenu;
    const activePath = url.split('?')[0];
    const username = props.auth?.user?.username ?? 'Akun';

    const isActive = (href: string): boolean => {
        if (href.includes('#')) {
            return false;
        }

        const path = href.split('#')[0];
        return activePath === path || (path !== '/dashboard' && activePath.startsWith(`${path}/`));
    };

    const renderLinks = (closeMenu = false): ReactElement[] =>
        menu.map((item) => (
            <Link
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                    isActive(item.href)
                        ? 'bg-white/10 text-white'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
                href={item.href}
                key={item.href}
                onClick={closeMenu ? () => setMenuOpen(false) : undefined}
            >
                <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                        isActive(item.href) ? 'bg-amber-300' : 'bg-slate-600 group-hover:bg-slate-400'
                    }`}
                />
                <span>{item.label}</span>
            </Link>
        ));

    const logoutButton = (
        <button
            className={`min-h-11 w-full rounded-xl px-3 text-left text-sm font-semibold transition-colors ${
                role === 'admin'
                    ? 'text-slate-300 hover:bg-white/5 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
            }`}
            onClick={() => router.post('/logout')}
            type="button"
        >
            Keluar
        </button>
    );

    return (
        <div className="min-h-dvh">
            <a
                className="sr-only fixed left-4 top-4 z-50 rounded-xl bg-white px-4 py-3 font-semibold text-sky-950 shadow-lg focus:not-sr-only"
                href="#main-content"
            >
                Lewati ke konten utama
            </a>
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sky-950 px-4 py-6 text-white shadow-xl shadow-slate-950/10 lg:flex">
                <Link className="flex items-center gap-3 px-2" href={role === 'admin' ? '/admin/dashboard' : '/dashboard'}>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm shadow-black/10">
                        <img alt="" className="h-full w-full rounded-lg object-contain" src="/images/pustaka-cendikia-logo.jpeg" />
                    </span>
                    <span>
                        <span className="block text-sm font-semibold tracking-wide text-white">Pustaka Cendikia</span>
                        <span className="mt-0.5 block text-xs text-slate-400">{role === 'admin' ? 'Administrasi' : 'Portal anggota'}</span>
                    </span>
                </Link>
                <nav aria-label="Menu utama" className="mt-9 flex-1 space-y-1 overflow-y-auto">
                    {renderLinks()}
                </nav>
                <div className={`space-y-2 border-t pt-4 ${role === 'admin' ? 'border-white/10' : 'border-slate-200'}`}>
                    <Link
                        className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-sm transition-colors ${
                            role === 'admin'
                                ? 'text-slate-300 hover:bg-white/5 hover:text-white'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                        }`}
                        href="/notifikasi"
                    >
                        <span>Notifikasi</span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            role === 'admin' ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-700'
                        }`}>
                            {props.notificationCount ?? 0}
                        </span>
                    </Link>
                    <Link
                        className={`flex min-h-12 items-center gap-3 rounded-xl px-3 transition-colors ${
                            role === 'admin' ? 'hover:bg-white/5' : 'hover:bg-slate-100'
                        }`}
                        href="/profil"
                    >
                        <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                            role === 'admin' ? 'bg-slate-700 text-slate-100' : 'bg-slate-200 text-slate-700'
                        }`}>
                            {username.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className={`block truncate text-sm font-semibold ${role === 'admin' ? 'text-white' : 'text-slate-800'}`}>
                                {username}
                            </span>
                            <span className={`mt-0.5 block text-xs ${role === 'admin' ? 'text-slate-400' : 'text-slate-500'}`}>
                                {role === 'admin' ? 'Administrator' : 'Anggota'}
                            </span>
                        </span>
                    </Link>
                    {logoutButton}
                </div>
            </aside>

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 flex min-h-[4.25rem] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:hidden">
                    <Link className="flex items-center gap-2.5 font-semibold text-slate-900" href={role === 'admin' ? '/admin/dashboard' : '/dashboard'}>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-0.5 ring-1 ring-slate-200">
                            <img alt="" className="h-full w-full rounded-md object-contain" src="/images/pustaka-cendikia-logo.jpeg" />
                        </span>
                        Pustaka Cendikia
                    </Link>
                    <button
                        aria-expanded={menuOpen}
                        aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
                        className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                        onClick={() => setMenuOpen((isOpen) => !isOpen)}
                        type="button"
                    >
                        <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
                        </svg>
                        {menuOpen ? 'Tutup' : 'Menu'}
                    </button>
                </header>
                {menuOpen && (
                    <div className="fixed inset-x-0 top-[4.25rem] z-40 max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-b border-slate-200 bg-white p-4 shadow-xl lg:hidden">
                        <nav aria-label="Menu utama" className="grid gap-1 rounded-xl bg-sky-950 p-3">
                            {renderLinks(true)}
                            <Link
                                className="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
                                href="/notifikasi"
                                onClick={() => setMenuOpen(false)}
                            >
                                <span>Notifikasi</span>
                                <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">{props.notificationCount ?? 0}</span>
                            </Link>
                            <Link
                                className="flex min-h-11 items-center rounded-xl px-3 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
                                href="/profil"
                                onClick={() => setMenuOpen(false)}
                            >
                                Profil · {username}
                            </Link>
                            <div className="border-t border-white/10 pt-2">
                                <button
                                    className="min-h-11 w-full rounded-xl px-3 text-left text-sm font-semibold text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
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
                    className="min-h-[calc(100dvh-4.25rem)] px-4 py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-7 sm:py-8 lg:min-h-dvh lg:px-8 lg:py-9 lg:pb-10"
                    id="main-content"
                    tabIndex={-1}
                >
                    {(props.flash?.success || props.flash?.status) && (
                        <div className="mx-auto mb-6 max-w-7xl rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900" role="status">
                            {props.flash.success ?? props.flash.status}
                        </div>
                    )}
                    {children}
                </div>
                <nav
                    aria-label="Navigasi bawah"
                    className="fixed inset-x-0 bottom-0 z-30 grid min-h-16 grid-cols-4 border-t border-slate-200 bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"
                >
                    {menu.slice(0, 4).map((item) => (
                        <Link
                            aria-current={isActive(item.href) ? 'page' : undefined}
                            className={`relative flex min-h-16 min-w-0 items-center justify-center px-1 text-center text-xs font-semibold transition-colors after:absolute after:inset-x-3 after:top-0 after:h-0.5 after:rounded-full after:transition-colors ${
                                isActive(item.href) ? 'text-sky-800' : 'text-slate-500 hover:text-slate-800'
                            } ${isActive(item.href) ? 'after:bg-sky-700' : 'after:bg-transparent'}`}
                            href={item.href}
                            key={item.href}
                        >
                            <span className="line-clamp-2">{item.label}</span>
                        </Link>
                    ))}
                </nav>
            </div>
        </div>
    );
}
