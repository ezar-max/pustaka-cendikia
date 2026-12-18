import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement, ReactNode } from 'react';
import { useState } from 'react';
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AdminPageHeader from '../../Components/AdminPageHeader';
import FormField from '../../Components/FormField';
import AdminLayout from '../../Layouts/AdminLayout';
import UserLayout from '../../Layouts/UserLayout';

type ProfileIconName = 'activity' | 'arrow' | 'book' | 'calendar' | 'check' | 'chevron' | 'edit' | 'lock' | 'logout';

type ProfileUser = {
    username: string;
    email: string;
    nis: string | null;
    role: 'admin' | 'pengguna';
    isActive: boolean;
};

type ActivityTone = 'danger' | 'muted' | 'primary' | 'success' | 'warning';

type RecentActivity = {
    id: number;
    action: string;
    bookTitle: string;
    date: string | null;
    tone: ActivityTone;
};

type ProfileProps = {
    user: ProfileUser;
    role: ProfileUser['role'];
    stats: {
        totalBooks: number;
        currentlyReading: number;
        completedBooks: number;
    };
    recentActivity: RecentActivity[];
    monthlyReading: { month: string; total: number }[];
};

function ProfileIcon({ name, className = 'h-5 w-5' }: { name: ProfileIconName; className?: string }): ReactElement {
    const iconPaths: Record<ProfileIconName, ReactNode> = {
        activity: <><path d="M3 12h4l2-5 4 10 2-5h6" /></>,
        arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
        book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V5H6.5A2.5 2.5 0 0 0 4 7.5v12Z" /><path d="M4 19.5v-12M8 7h8" /></>,
        calendar: <><rect width="18" height="16" x="3" y="5" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>,
        check: <path d="m5 12 4 4L19 6" />,
        chevron: <path d="m6 9 6 6 6-6" />,
        edit: <><path d="m15 5 4 4" /><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /></>,
        lock: <><rect width="16" height="11" x="4" y="10" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" /></>,
        logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6" /></>,
    };

    return (
        <svg
            aria-hidden="true"
            className={className}
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
        >
            {iconPaths[name]}
        </svg>
    );
}

function formatActivityDate(value: string | null): string {
    if (!value) {
        return 'Tanggal tidak tersedia';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(new Date(value));
}

function formatActivityTime(value: string | null): string {
    if (!value) {
        return '';
    }

    return new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value));
}

export default function ProfileEdit({
    user,
    role,
    stats,
    recentActivity,
    monthlyReading,
}: ProfileProps): ReactElement {
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const profile = useForm({ username: user.username, email: user.email, nis: user.nis ?? '' });
    const password = useForm({ current_password: '', password: '', password_confirmation: '' });
    const Layout = role === 'admin' ? AdminLayout : UserLayout;
    const initials = user.username
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase();
    const metrics = [
        { icon: 'book', label: 'Buku dibaca', value: stats.totalBooks },
        { icon: 'activity', label: 'Sedang dibaca', value: stats.currentlyReading },
        { icon: 'calendar', label: 'Selesai dibaca', value: stats.completedBooks },
    ] as const;
    const activityToneClasses: Record<ActivityTone, string> = {
        danger: 'bg-status-overdue text-white',
        muted: 'bg-slate-200 text-slate-700',
        primary: 'bg-primary text-white',
        success: 'bg-status-returned text-white',
        warning: 'bg-accent text-ink',
    };
    const activityIconNames: Record<ActivityTone, ProfileIconName> = {
        danger: 'activity',
        muted: 'activity',
        primary: 'book',
        success: 'check',
        warning: 'book',
    };
    const roleLabel = user.role === 'admin' ? 'Administrator' : 'Anggota';

    const updateProfile = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        profile.put('/profil', { onSuccess: () => setIsEditingProfile(false) });
    };

    const updatePassword = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        password.put('/profil/kata-sandi', { onSuccess: () => password.reset() });
    };

    return (
        <>
            <Head title="Profil saya" />
            <Layout>
                <main className="mx-auto max-w-6xl">
                    <AdminPageHeader
                        description="Kelola informasi akun dan lihat aktivitas perpustakaan Anda."
                        eyebrow={role === 'admin' ? 'Akun administrator' : 'Akun anggota'}
                        title="Profil Saya"
                    />

                    <div className="mt-5 space-y-5">
                        <section className="glass-card grid gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1.5fr)] md:items-center">
                            <div className="flex min-w-0 items-center gap-4">
                                <div className="flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-full bg-highlight text-xl font-bold text-primary ring-4 ring-white shadow-sm sm:h-20 sm:w-20 sm:text-2xl">
                                    {initials || 'A'}
                                </div>
                                <div className="min-w-0">
                                    <h2 className="break-words text-lg font-bold leading-tight text-ink sm:text-xl">{user.username}</h2>
                                    <p className="mt-1 break-all text-xs text-muted">NIS {user.nis || 'belum diisi'}</p>
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <span className={`inline-flex min-h-7 items-center rounded-full px-3 text-xs font-semibold ${user.isActive ? 'bg-highlight text-primary' : 'bg-amber-100 text-amber-900'}`}>
                                            {user.isActive ? `${roleLabel} aktif` : 'Akun nonaktif'}
                                        </span>
                                        <span className="text-xs font-medium text-muted">{roleLabel}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:divide-x md:divide-sky-100 md:gap-0">
                                {metrics.map((metric) => (
                                    <div className="min-w-0 rounded-xl bg-slate-50/70 px-3 py-3 md:rounded-none md:bg-transparent md:px-4 md:py-2" key={metric.label}>
                                        <ProfileIcon className="h-5 w-5 text-primary" name={metric.icon} />
                                        <p className="mt-1 text-xl font-bold tabular-nums text-ink sm:text-2xl">{metric.value}</p>
                                        <p className="text-[11px] leading-4 text-muted sm:text-xs">{metric.label}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                            <section className="glass-card min-w-0 p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-3 border-b border-sky-100 pb-3">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-highlight text-primary">
                                            <ProfileIcon name="book" />
                                        </span>
                                        <h2 className="text-sm font-bold text-ink sm:text-base">Informasi Pribadi</h2>
                                    </div>
                                    <button
                                        aria-controls="profile-edit-form"
                                        aria-expanded={isEditingProfile}
                                        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 text-xs font-semibold text-primary transition hover:bg-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                        onClick={() => setIsEditingProfile((isOpen) => !isOpen)}
                                        type="button"
                                    >
                                        <ProfileIcon className="h-4 w-4" name="edit" />
                                        {isEditingProfile ? 'Tutup' : 'Edit'}
                                    </button>
                                </div>

                                {!isEditingProfile ? (
                                    <dl className="mt-3 space-y-3">
                                        {[
                                            { label: 'Nama pengguna', value: user.username },
                                            { label: 'NIS', value: user.nis || 'Belum diisi' },
                                            { label: 'Email', value: user.email },
                                            { label: 'Jenis akun', value: roleLabel },
                                        ].map((item) => (
                                            <div className="grid min-w-0 grid-cols-[7rem_minmax(0,1fr)] gap-2 text-xs sm:grid-cols-[8rem_minmax(0,1fr)]" key={item.label}>
                                                <dt className="text-muted">{item.label}</dt>
                                                <dd className="min-w-0 break-words font-medium text-ink">{item.value}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                ) : (
                                    <form className="mt-4 space-y-4" id="profile-edit-form" onSubmit={updateProfile}>
                                        <FormField
                                            error={profile.errors.username}
                                            id="profile-username"
                                            label="Nama pengguna"
                                            onChange={(event) => profile.setData('username', event.target.value)}
                                            required
                                            value={profile.data.username}
                                        />
                                        <FormField
                                            error={profile.errors.email}
                                            id="profile-email"
                                            label="Email"
                                            onChange={(event) => profile.setData('email', event.target.value)}
                                            required
                                            type="email"
                                            value={profile.data.email}
                                        />
                                        <FormField
                                            error={profile.errors.nis}
                                            hint={role === 'admin' ? 'Opsional untuk akun administrator.' : undefined}
                                            id="profile-nis"
                                            label="NIS (opsional)"
                                            onChange={(event) => profile.setData('nis', event.target.value)}
                                            value={profile.data.nis}
                                        />
                                        <button
                                            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
                                            disabled={profile.processing}
                                            type="submit"
                                        >
                                            {profile.processing ? 'Menyimpan...' : 'Simpan profil'}
                                        </button>
                                    </form>
                                )}
                            </section>

                            <section className="glass-card min-w-0 p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-3 border-b border-sky-100 pb-3">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-highlight text-primary">
                                            <ProfileIcon name="activity" />
                                        </span>
                                        <h2 className="text-sm font-bold text-ink sm:text-base">Aktivitas Terbaru</h2>
                                    </div>
                                    <Link
                                        className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-semibold text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                        href={role === 'admin' ? '/admin/aktivitas-baca' : '/bacaan'}
                                    >
                                        Riwayat <ProfileIcon className="h-4 w-4" name="arrow" />
                                    </Link>
                                </div>

                                {recentActivity.length > 0 ? (
                                    <ul className="mt-1 divide-y divide-sky-50">
                                        {recentActivity.map((activity) => (
                                            <li className="flex min-w-0 items-center gap-3 py-3" key={activity.id}>
                                                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${activityToneClasses[activity.tone]}`}>
                                                    <ProfileIcon className="h-4 w-4" name={activityIconNames[activity.tone]} />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs font-semibold text-ink">{activity.action}</p>
                                                    <p className="truncate text-[11px] text-muted" title={activity.bookTitle}>{activity.bookTitle}</p>
                                                </div>
                                                <time className="shrink-0 text-right text-[10px] leading-4 text-muted sm:text-[11px]" dateTime={activity.date ?? undefined}>
                                                    <span className="block">{formatActivityDate(activity.date)}</span>
                                                    <span className="block">{formatActivityTime(activity.date)}</span>
                                                </time>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="flex min-h-36 flex-col items-center justify-center px-4 text-center">
                                        <p className="text-sm font-semibold text-ink">Belum ada aktivitas membaca</p>
                                        <p className="mt-1 max-w-xs text-xs leading-5 text-muted">Buku yang mulai Anda baca akan tercatat di sini.</p>
                                    </div>
                                )}
                            </section>
                        </div>

                        <section className="glass-card min-w-0 p-4 sm:p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-highlight text-primary">
                                        <ProfileIcon name="activity" />
                                    </span>
                                    <div>
                                        <h2 className="text-sm font-bold text-ink sm:text-base">Aktivitas Membaca</h2>
                                        <p className="mt-0.5 text-xs text-muted">Jumlah hari membaca dalam enam bulan terakhir.</p>
                                    </div>
                                </div>
                                <Link
                                    className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-semibold text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                    href={role === 'admin' ? '/admin/aktivitas-baca' : '/bacaan'}
                                >
                                    Lihat detail <ProfileIcon className="h-4 w-4" name="arrow" />
                                </Link>
                            </div>

                            <figure aria-label="Grafik aktivitas membaca per bulan" className="mt-4 h-52 sm:h-60">
                                <ResponsiveContainer height="100%" width="100%">
                                    <LineChart data={monthlyReading} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                                        <CartesianGrid stroke="var(--color-highlight)" vertical={false} />
                                        <XAxis axisLine={false} dataKey="month" tick={{ fill: 'var(--color-muted)', fontSize: 11 }} tickLine={false} />
                                        <YAxis allowDecimals={false} axisLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 10 }} tickLine={false} width={34} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'var(--color-surface)',
                                                border: '1px solid var(--color-border)',
                                                borderRadius: 12,
                                                boxShadow: '0 10px 30px rgb(15 23 42 / 8%)',
                                                fontSize: 12,
                                            }}
                                        />
                                        <Line
                                            activeDot={{ r: 5, strokeWidth: 0 }}
                                            dataKey="total"
                                            dot={{ r: 3, strokeWidth: 0 }}
                                            name="Aktivitas membaca"
                                            stroke="var(--color-primary)"
                                            strokeWidth={2.5}
                                            type="monotone"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                                <figcaption className="sr-only">
                                    {monthlyReading.map((item) => `${item.month}: ${item.total} hari membaca`).join(', ')}
                                </figcaption>
                            </figure>

                            {stats.totalBooks === 0 && (
                                <p className="text-center text-xs text-muted">Grafik akan terisi setelah Anda mulai membaca ebook.</p>
                            )}
                        </section>

                        <details className="glass-card group overflow-hidden">
                            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:px-5">
                                <span className="flex min-w-0 items-center gap-2.5">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-highlight text-primary">
                                        <ProfileIcon name="lock" />
                                    </span>
                                    <span>
                                        <span className="block text-sm font-bold text-ink">Keamanan akun</span>
                                        <span className="block text-xs text-muted">Perbarui kata sandi Anda</span>
                                    </span>
                                </span>
                                <ProfileIcon className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" name="chevron" />
                            </summary>
                            <form className="space-y-4 border-t border-sky-100 px-4 py-5 sm:px-5" onSubmit={updatePassword}>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <FormField
                                        autoComplete="current-password"
                                        error={password.errors.current_password}
                                        id="current-password"
                                        label="Kata sandi saat ini"
                                        onChange={(event) => password.setData('current_password', event.target.value)}
                                        required
                                        type="password"
                                        value={password.data.current_password}
                                    />
                                    <div className="hidden sm:block" />
                                    <FormField
                                        autoComplete="new-password"
                                        error={password.errors.password}
                                        id="new-password"
                                        label="Kata sandi baru"
                                        onChange={(event) => password.setData('password', event.target.value)}
                                        required
                                        type="password"
                                        value={password.data.password}
                                    />
                                    <FormField
                                        autoComplete="new-password"
                                        error={password.errors.password_confirmation}
                                        id="new-password-confirmation"
                                        label="Ulangi kata sandi baru"
                                        onChange={(event) => password.setData('password_confirmation', event.target.value)}
                                        required
                                        type="password"
                                        value={password.data.password_confirmation}
                                    />
                                </div>
                                <button
                                    className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
                                    disabled={password.processing}
                                    type="submit"
                                >
                                    {password.processing ? 'Memperbarui...' : 'Ubah kata sandi'}
                                </button>
                            </form>
                        </details>

                        <button
                            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-status-overdue/30 bg-white px-4 text-sm font-semibold text-status-overdue transition hover:bg-status-overdue/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-status-overdue"
                            onClick={() => router.post('/logout')}
                            type="button"
                        >
                            <ProfileIcon className="h-5 w-5" name="logout" />
                            Keluar dari akun
                        </button>
                    </div>
                </main>
            </Layout>
        </>
    );
}
