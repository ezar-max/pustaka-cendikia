import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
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

    const saveProgress = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(`/baca/${book.id}/progres`);
    };

    return (
        <>
            <Head title={`Baca ${book.title}`} />
            <UserLayout>
                <main className="mx-auto max-w-7xl">
                    <Link className="text-sm font-semibold text-sky-800 hover:underline" href={`/buku/${book.id}`}>
                        Kembali ke detail buku
                    </Link>
                    <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-sky-800">Pembaca ebook</p>
                            <h1 className="mt-1 text-2xl font-bold text-slate-950">{book.title}</h1>
                        </div>
                        <form className="flex items-end gap-3" onSubmit={saveProgress}>
                            <FormField
                                error={form.errors.last_page}
                                id="last_page"
                                label="Halaman terakhir"
                                max={book.pageCount ?? undefined}
                                min="1"
                                onChange={(event) => form.setData('last_page', event.target.value)}
                                type="number"
                                value={form.data.last_page}
                            />
                            <button
                                className="min-h-12 rounded-xl bg-sky-800 px-4 font-semibold text-white hover:bg-sky-900 disabled:opacity-60"
                                disabled={form.processing}
                                type="submit"
                            >
                                Simpan progres
                            </button>
                        </form>
                    </div>
                    <section className="glass-card mt-5 p-2 sm:p-3">
                        <iframe
                            className="h-[calc(100vh-15rem)] min-h-[32rem] w-full rounded-xl bg-white"
                            src={`/baca/${book.id}/file`}
                            title={`Pembaca PDF: ${book.title}`}
                        />
                    </section>
                </main>
            </UserLayout>
        </>
    );
}
