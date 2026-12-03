import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';

type Settings = {
    max_loans: number;
    loan_days: number;
    max_extend: number;
    pickup_days: number;
    fine_per_day: number;
};

type Field = { key: keyof Settings; label: string; min: number; max: number };
const fields: Field[] = [
    { key: 'max_loans', label: 'Maksimum peminjaman aktif', min: 1, max: 10 },
    { key: 'loan_days', label: 'Lama peminjaman (hari)', min: 1, max: 60 },
    { key: 'max_extend', label: 'Maksimum perpanjangan', min: 0, max: 5 },
    { key: 'pickup_days', label: 'Batas pengambilan (hari)', min: 1, max: 14 },
    { key: 'fine_per_day', label: 'Denda keterlambatan per hari (rupiah)', min: 0, max: 1000000 },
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
                <main className="mx-auto max-w-3xl">
                    <p className="text-sm font-semibold text-sky-800">Kebijakan layanan</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Pengaturan peminjaman</h1>
                    <form className="glass-card mt-6 space-y-5" onSubmit={submit}>
                        {fields.map(({ key, label, min, max }) => (
                            <div className="space-y-2" key={key}>
                                <label className="block text-sm font-semibold text-slate-800" htmlFor={key}>{label}</label>
                                <input
                                    className="min-h-12 w-full rounded-xl border border-sky-200 bg-white/80 px-4"
                                    id={key}
                                    max={max}
                                    min={min}
                                    onChange={(event) => form.setData(key, Number(event.target.value))}
                                    required
                                    type="number"
                                    value={form.data[key]}
                                />
                                {form.errors[key] && <p className="text-sm text-red-700">{form.errors[key]}</p>}
                            </div>
                        ))}
                        <button className="min-h-11 rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900" disabled={form.processing} type="submit">
                            Simpan aturan
                        </button>
                    </form>
                </main>
            </AdminLayout>
        </>
    );
}
