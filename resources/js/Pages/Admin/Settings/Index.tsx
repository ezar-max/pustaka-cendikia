import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import FormField from '../../../Components/FormField';
import AdminLayout from '../../../Layouts/AdminLayout';

type Settings = {
    max_loans: number;
    loan_days: number;
    max_extend: number;
    pickup_days: number;
    fine_per_day: number;
};

type FieldMeta = {
    key: keyof Settings;
    label: string;
    hint: string;
    min: number;
    max: number;
};

const loanFields: FieldMeta[] = [
    {
        key: 'max_loans',
        label: 'Maksimum peminjaman aktif',
        hint: 'Jumlah buku maksimal per anggota dalam satu waktu, termasuk pengajuan yang masih menunggu.',
        min: 1,
        max: 10,
    },
    {
        key: 'loan_days',
        label: 'Lama peminjaman (hari)',
        hint: 'Durasi standar peminjaman buku fisik sejak tanggal diambil.',
        min: 1,
        max: 60,
    },
    {
        key: 'max_extend',
        label: 'Maksimum perpanjangan (kali)',
        hint: 'Berapa kali anggota dapat memperpanjang peminjaman sebelum melewati jatuh tempo.',
        min: 0,
        max: 5,
    },
    {
        key: 'pickup_days',
        label: 'Batas pengambilan (hari)',
        hint: 'Tenggang waktu pengambilan buku setelah disetujui sebelum otomatis dibatalkan.',
        min: 1,
        max: 14,
    },
];

export default function AdminSettingsIndex({ settings }: { settings: Settings }): ReactElement {
    const form = useForm(settings);

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.put('/admin/pengaturan');
    };

    return (
        <>
            <Head title="Pengaturan perpustakaan" />
            <AdminLayout>
                <main className="mx-auto max-w-6xl">
                    <AdminPageHeader
                        description="Atur batas jumlah peminjaman, lama masa pinjam, perpanjangan, dan besaran denda harian."
                        eyebrow="Kebijakan layanan"
                        title="Pengaturan peminjaman"
                    />

                    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
                        <form className="space-y-6" onSubmit={submit}>
                            <section className="glass-card space-y-5 p-6">
                                <div className="border-b border-slate-100 pb-3">
                                    <h2 className="text-base font-semibold text-slate-900">Batas &amp; durasi sirkulasi</h2>
                                    <p className="mt-0.5 text-xs text-slate-500">Berlaku otomatis untuk seluruh pengajuan baru.</p>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    {loanFields.map(({ key, label, hint, min, max }) => (
                                        <FormField
                                            error={form.errors[key]}
                                            hint={hint}
                                            id={key}
                                            key={key}
                                            label={label}
                                            max={max}
                                            min={min}
                                            onChange={(event) => form.setData(key, Number(event.target.value))}
                                            required
                                            type="number"
                                            value={form.data[key]}
                                        />
                                    ))}
                                </div>
                            </section>

                            <section className="glass-card space-y-5 p-6">
                                <div className="border-b border-slate-100 pb-3">
                                    <h2 className="text-base font-semibold text-slate-900">Ketentuan denda keterlambatan</h2>
                                    <p className="mt-0.5 text-xs text-slate-500">Dihitung per hari per buku saat pengembalian tercatat terlambat.</p>
                                </div>

                                <FormField
                                    error={form.errors.fine_per_day}
                                    hint="Isi 0 jika perpustakaan tidak menerapkan denda keterlambatan."
                                    id="fine_per_day"
                                    label="Denda keterlambatan per hari (rupiah)"
                                    max={1000000}
                                    min={0}
                                    onChange={(event) => form.setData('fine_per_day', Number(event.target.value))}
                                    required
                                    type="number"
                                    value={form.data.fine_per_day}
                                />
                            </section>

                            <div className="flex justify-end">
                                <button
                                    className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-6 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900 disabled:opacity-50"
                                    disabled={form.processing}
                                    type="submit"
                                >
                                    {form.processing ? 'Menyimpan...' : 'Simpan aturan'}
                                </button>
                            </div>
                        </form>

                        <aside className="glass-card space-y-4 p-6 lg:sticky lg:top-8">
                            <div className="border-b border-slate-100 pb-3">
                                <h2 className="text-sm font-semibold text-slate-900">Ringkasan aturan aktif</h2>
                                <p className="mt-0.5 text-xs text-slate-500">Pratinjau ketentuan berdasarkan nilai di formulir.</p>
                            </div>
                            <dl className="space-y-3 text-sm">
                                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
                                    <dt className="text-slate-500">Kuota aktif</dt>
                                    <dd className="font-semibold text-slate-900 tabular-nums">{form.data.max_loans} buku</dd>
                                </div>
                                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
                                    <dt className="text-slate-500">Masa pinjam</dt>
                                    <dd className="font-semibold text-slate-900 tabular-nums">{form.data.loan_days} hari</dd>
                                </div>
                                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
                                    <dt className="text-slate-500">Perpanjangan</dt>
                                    <dd className="font-semibold text-slate-900 tabular-nums">
                                        {form.data.max_extend > 0 ? `Maksimal ${form.data.max_extend} kali` : 'Tidak tersedia'}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
                                    <dt className="text-slate-500">Batas ambil</dt>
                                    <dd className="font-semibold text-slate-900 tabular-nums">{form.data.pickup_days} hari</dd>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                    <dt className="text-slate-500">Denda harian</dt>
                                    <dd className="font-semibold text-slate-900 tabular-nums">
                                        {form.data.fine_per_day > 0
                                            ? `Rp${Number(form.data.fine_per_day).toLocaleString('id-ID')}`
                                            : 'Tanpa denda'}
                                    </dd>
                                </div>
                            </dl>
                        </aside>
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
