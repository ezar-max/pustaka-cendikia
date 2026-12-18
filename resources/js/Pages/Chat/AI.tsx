import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useEffect, useRef } from 'react';
import AiBookRecommendations, { type AiBookSuggestion } from '../../Components/AiBookRecommendations';
import UserLayout from '../../Layouts/UserLayout';

type AiMessage = {
    id: number;
    role: 'user' | 'assistant';
    content: string;
    createdAt: string | null;
    books: AiBookSuggestion[];
};

type AiChatProps = {
    conversations: { id: number; title: string; updatedAt: string | null }[];
    selectedConversationId: number | null;
    messages: AiMessage[];
};

const formatTime = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(date)) : '';

export default function AiChat({ conversations, selectedConversationId, messages }: AiChatProps): ReactElement {
    const form = useForm<{ message: string; conversation_id: number | null }>({
        message: '',
        conversation_id: selectedConversationId,
    });
    const endOfMessages = useRef<HTMLDivElement>(null);

    useEffect(() => {
        form.setData('conversation_id', selectedConversationId);
        endOfMessages.current?.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'end',
        });
    }, [selectedConversationId, messages.length, form.processing]);

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post('/chat-ai', {
            preserveScroll: true,
            onSuccess: () => form.reset('message'),
        });
    };

    return (
        <>
            <Head title="Library Assistant" />
            <UserLayout>
                <main className="mx-auto max-w-7xl">
                    <header className="mb-5">
                        <p className="text-sm font-semibold text-sky-800">Pustaka Cendikia · SMK Negeri 1 Gunung Putri</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Library Assistant</h1>
                    </header>
                    <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
                        <aside className="glass-card h-fit">
                            <Link className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white" href="/chat-ai?new=1">
                                Percakapan baru
                            </Link>
                            <h2 className="mt-5 text-sm font-bold text-slate-900">Riwayat percakapan</h2>
                            <nav aria-label="Riwayat Chat AI" className="mt-2 grid gap-1">
                                {conversations.map((conversation) => (
                                    <Link
                                        aria-current={selectedConversationId === conversation.id ? 'page' : undefined}
                                        className={`rounded-xl px-3 py-3 text-sm ${
                                            selectedConversationId === conversation.id ? 'bg-sky-100 font-semibold text-sky-900' : 'text-slate-700 hover:bg-white/70'
                                        }`}
                                        href={`/chat-ai?conversation_id=${conversation.id}`}
                                        key={conversation.id}
                                    >
                                        <span className="line-clamp-2">{conversation.title}</span>
                                        <span className="mt-1 block text-xs font-normal text-slate-500">{formatTime(conversation.updatedAt)}</span>
                                    </Link>
                                ))}
                                {conversations.length === 0 && <p className="py-4 text-xs text-slate-500">Pertanyaan yang dikirim akan tersimpan di sini.</p>}
                            </nav>
                        </aside>
                        <section aria-label="Percakapan dengan Library Assistant" className="glass-card flex min-h-[34rem] flex-col p-0">
                            <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
                                {messages.map((message) => (
                                    <article className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`} key={message.id}>
                                        <div className={`max-w-[90%] rounded-2xl px-4 py-3 ${
                                            message.role === 'user' ? 'bg-sky-800 text-white' : 'border border-sky-100 bg-white/80 text-slate-900'
                                        }`}>
                                            <p className={`text-xs font-semibold ${message.role === 'user' ? 'text-sky-100' : 'text-sky-900'}`}>
                                                {message.role === 'user' ? 'Anda' : 'Asisten Pustaka'}
                                            </p>
                                            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">{message.content}</p>
                                            {message.role === 'assistant' && <AiBookRecommendations books={message.books} />}
                                            <p className={`mt-2 text-right text-[11px] ${message.role === 'user' ? 'text-sky-100' : 'text-slate-500'}`}>{formatTime(message.createdAt)}</p>
                                        </div>
                                    </article>
                                ))}
                                {messages.length === 0 && (
                                    <div className="mx-auto max-w-lg py-16 text-center">
                                        <h2 className="text-lg font-bold text-slate-950">Ada yang ingin ditanyakan?</h2>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">Cari ebook, tanyakan informasi koleksi, atau minta rekomendasi buku untuk dibaca.</p>
                                        <div className="mt-5 flex flex-wrap justify-center gap-2">
                                            {['Cari buku.', 'Rekomendasi buku.', 'Buku tentang teknologi.', 'Bantuan penggunaan website.'].map((prompt) => (
                                                <button
                                                    className="min-h-11 rounded-full border border-sky-200 bg-white px-4 text-sm font-semibold text-sky-900 transition hover:bg-sky-50"
                                                    key={prompt}
                                                    onClick={() => form.setData('message', prompt)}
                                                    type="button"
                                                >
                                                    {prompt}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {form.processing && (
                                    <div className="flex justify-start">
                                        <div aria-label="Library Assistant sedang mengetik" className="flex min-h-11 items-center gap-1.5 rounded-2xl border border-sky-100 bg-white px-4" role="status">
                                            <span className="h-2 w-2 rounded-full bg-sky-700 motion-safe:animate-pulse" />
                                            <span className="h-2 w-2 rounded-full bg-sky-700 motion-safe:animate-pulse [animation-delay:150ms]" />
                                            <span className="h-2 w-2 rounded-full bg-sky-700 motion-safe:animate-pulse [animation-delay:300ms]" />
                                        </div>
                                    </div>
                                )}
                                <div ref={endOfMessages} />
                            </div>
                            <form className="border-t border-sky-100 p-4" onSubmit={submit}>
                                <label className="sr-only" htmlFor="ai-message">Tulis pertanyaan</label>
                                <div className="flex items-end gap-2">
                                    <textarea
                                        className="min-h-12 flex-1 resize-y rounded-xl border border-sky-200 bg-white/80 px-4 py-3 text-base outline-none focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
                                        id="ai-message"
                                        maxLength={2000}
                                        onChange={(event) => form.setData('message', event.target.value)}
                                        placeholder="Tulis pertanyaan tentang perpustakaan..."
                                        required
                                        rows={2}
                                        value={form.data.message}
                                    />
                                    <button className="min-h-12 rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900 disabled:opacity-60" disabled={form.processing || form.data.message.trim().length === 0} type="submit">
                                        {form.processing ? 'Menjawab...' : 'Kirim'}
                                    </button>
                                </div>
                                {form.errors.message && <p className="mt-2 text-sm text-red-700">{form.errors.message}</p>}
                            </form>
                        </section>
                    </div>
                </main>
            </UserLayout>
        </>
    );
}
