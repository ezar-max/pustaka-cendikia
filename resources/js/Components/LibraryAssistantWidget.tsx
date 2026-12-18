import { Link } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useEffect, useRef, useState } from 'react';
import AiBookRecommendations, { type AiBookSuggestion } from './AiBookRecommendations';

type AssistantMessage = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    books: AiBookSuggestion[];
};

type ChatResponse = {
    conversation_id: number;
    answer: string;
    books: AiBookSuggestion[];
    message?: string;
};

const quickPrompts = [
    'Cari buku.',
    'Rekomendasi buku.',
    'Buku tentang teknologi.',
    'Bantuan penggunaan website.',
];

export default function LibraryAssistantWidget(): ReactElement {
    const [isOpen, setIsOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [conversationId, setConversationId] = useState<number | null>(null);
    const [messages, setMessages] = useState<AssistantMessage[]>([]);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
            endOfMessagesRef.current?.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                block: 'end',
            });
        }
    }, [isOpen, messages.length, isProcessing]);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const sendMessage = async (value: string): Promise<void> => {
        const content = value.trim();

        if (content.length === 0 || isProcessing) {
            return;
        }

        const csrfToken = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;
        if (!csrfToken) {
            setError('Sesi keamanan tidak ditemukan. Muat ulang halaman lalu coba kembali.');
            return;
        }

        const pendingMessageId = `user-${Date.now()}`;
        setMessages((currentMessages) => [
            ...currentMessages,
            { id: pendingMessageId, role: 'user', content, books: [] },
        ]);
        setMessage('');
        setError(null);
        setIsProcessing(true);

        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 70000);

        try {
            const response = await fetch('/chat-ai/message', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({ message: content, conversation_id: conversationId }),
                signal: controller.signal,
            });
            const payload = await response.json() as Partial<ChatResponse>;
            const answer = payload.answer;
            const books = payload.books;

            if (!response.ok) {
                throw new Error(typeof payload.message === 'string' ? payload.message : 'Pesan belum dapat diproses. Silakan coba kembali.');
            }

            if (
                typeof payload.conversation_id !== 'number'
                || typeof answer !== 'string'
                || !Array.isArray(books)
            ) {
                throw new Error('Respons Library Assistant tidak dapat dibaca. Silakan coba kembali.');
            }

            setConversationId(payload.conversation_id);
            setMessages((currentMessages) => [
                ...currentMessages,
                {
                    id: `assistant-${Date.now()}`,
                    role: 'assistant',
                    content: answer,
                    books,
                },
            ]);
        } catch (requestError) {
            setMessages((currentMessages) => currentMessages.filter((item) => item.id !== pendingMessageId));
            setMessage(content);
            setError(
                requestError instanceof DOMException && requestError.name === 'AbortError'
                    ? 'Permintaan memerlukan waktu terlalu lama. Silakan coba kembali.'
                    : requestError instanceof Error
                        ? requestError.message
                        : 'Library Assistant tidak dapat dihubungi. Silakan coba kembali.',
            );
        } finally {
            window.clearTimeout(timeout);
            setIsProcessing(false);
        }
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        void sendMessage(message);
    };

    const startNewConversation = (): void => {
        if (isProcessing) {
            return;
        }

        setConversationId(null);
        setMessages([]);
        setMessage('');
        setError(null);
        inputRef.current?.focus();
    };

    return (
        <>
            <section
                aria-hidden={!isOpen}
                aria-label="Library Assistant"
                className={`fixed bottom-[calc(10rem+env(safe-area-inset-bottom))] right-3 z-40 flex max-h-[min(64dvh,42rem)] w-[calc(100vw-1.5rem)] max-w-[25rem] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-2xl shadow-slate-900/20 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none sm:right-6 lg:bottom-24 ${
                    isOpen ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none translate-y-3 scale-95 opacity-0'
                }`}
                id="library-assistant-panel"
                inert={!isOpen}
                role="dialog"
            >
                <header className="flex items-center gap-3 border-b border-sky-100 bg-sky-50/80 px-4 py-3">
                    <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-800 text-white">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V5H6.5A2.5 2.5 0 0 0 4 7.5v12Z" />
                            <path d="M4 19.5v-12M8 7h8" />
                        </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                        <h2 className="truncate text-sm font-bold text-slate-950">Library Assistant</h2>
                        <p className="text-xs text-slate-600">Asisten perpustakaan Pustaka Cendikia</p>
                    </div>
                    <button
                        aria-label="Percakapan baru"
                        className="inline-flex h-11 min-w-11 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-sky-900"
                        disabled={isProcessing}
                        onClick={startNewConversation}
                        title="Percakapan baru"
                        type="button"
                    >
                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                    </button>
                    <button
                        aria-label="Tutup Library Assistant"
                        className="inline-flex h-11 min-w-11 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-sky-900"
                        onClick={() => {
                            setIsOpen(false);
                            triggerRef.current?.focus();
                        }}
                        type="button"
                    >
                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path d="m18 6-12 12M6 6l12 12" />
                        </svg>
                    </button>
                </header>

                <div aria-live="polite" aria-relevant="additions text" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" role="log">
                    {messages.length === 0 ? (
                        <div className="py-2">
                            <div className="rounded-2xl rounded-tl-md bg-sky-50 p-4">
                                <p className="text-sm font-bold text-slate-900">Halo! Saya siap membantu.</p>
                                <p className="mt-1 text-sm leading-6 text-slate-700">
                                    Cari ebook, temukan bacaan sesuai minat, atau tanyakan cara menggunakan perpustakaan.
                                </p>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {quickPrompts.map((prompt) => (
                                    <button
                                        className="min-h-11 rounded-full border border-sky-200 bg-white px-3 text-xs font-semibold text-sky-900 transition hover:bg-sky-50 disabled:opacity-60"
                                        disabled={isProcessing}
                                        key={prompt}
                                        onClick={() => void sendMessage(prompt)}
                                        type="button"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        messages.map((item) => (
                            <article className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`} key={item.id}>
                                <div className={`max-w-[92%] rounded-2xl px-3.5 py-3 ${
                                    item.role === 'user' ? 'rounded-br-md bg-sky-800 text-white' : 'rounded-bl-md border border-sky-100 bg-slate-50 text-slate-900'
                                }`}>
                                    <p className={`text-xs font-semibold ${item.role === 'user' ? 'text-sky-100' : 'text-sky-900'}`}>
                                        {item.role === 'user' ? 'Anda' : 'Library Assistant'}
                                    </p>
                                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">{item.content}</p>
                                    {item.role === 'assistant' && <AiBookRecommendations books={item.books} />}
                                </div>
                            </article>
                        ))
                    )}
                    {isProcessing && (
                        <div className="flex justify-start">
                            <div aria-label="Library Assistant sedang mengetik" className="flex min-h-11 items-center gap-1.5 rounded-2xl rounded-bl-md border border-sky-100 bg-slate-50 px-4" role="status">
                                <span className="h-2 w-2 rounded-full bg-sky-700 motion-safe:animate-pulse" />
                                <span className="h-2 w-2 rounded-full bg-sky-700 motion-safe:animate-pulse [animation-delay:150ms]" />
                                <span className="h-2 w-2 rounded-full bg-sky-700 motion-safe:animate-pulse [animation-delay:300ms]" />
                            </div>
                        </div>
                    )}
                    <div ref={endOfMessagesRef} />
                </div>

                <div className="border-t border-sky-100 bg-white p-3">
                    {error && <p className="mb-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{error}</p>}
                    <form className="flex items-end gap-2" onSubmit={submit}>
                        <label className="sr-only" htmlFor="library-assistant-message">Tulis pertanyaan</label>
                        <textarea
                            className="min-h-12 min-w-0 flex-1 resize-none rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-base leading-6 text-slate-900 outline-none placeholder:text-slate-500 focus:border-sky-700 focus:ring-4 focus:ring-sky-100"
                            id="library-assistant-message"
                            maxLength={2000}
                            onChange={(event) => setMessage(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter' && !event.shiftKey) {
                                    event.preventDefault();
                                    void sendMessage(message);
                                }
                            }}
                            placeholder="Tulis pertanyaan..."
                            ref={inputRef}
                            rows={1}
                            value={message}
                        />
                        <button
                            aria-label="Kirim pesan"
                            className="inline-flex h-12 min-w-12 items-center justify-center rounded-xl bg-sky-800 text-white transition hover:bg-sky-900 disabled:opacity-50"
                            disabled={isProcessing || message.trim().length === 0}
                            type="submit"
                        >
                            <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" />
                            </svg>
                        </button>
                    </form>
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                        <Link className="min-h-8 content-center font-semibold text-sky-800 underline-offset-2 hover:underline" href="/chat-ai" tabIndex={isOpen ? 0 : -1}>
                            Riwayat percakapan
                        </Link>
                        <Link className="min-h-8 content-center font-medium text-slate-600 underline-offset-2 hover:underline" href="/chat-admin" tabIndex={isOpen ? 0 : -1}>
                            Chat Admin
                        </Link>
                    </div>
                </div>
            </section>

            <button
                aria-controls="library-assistant-panel"
                aria-expanded={isOpen}
                aria-label={isOpen ? 'Tutup Library Assistant' : 'Buka Library Assistant'}
                className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] right-3 z-50 inline-flex h-14 min-h-14 min-w-14 items-center justify-center rounded-full bg-sky-800 text-white shadow-xl shadow-sky-900/25 transition hover:bg-sky-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-800 motion-reduce:transition-none sm:right-6 lg:bottom-6"
                onClick={() => setIsOpen((open) => !open)}
                ref={triggerRef}
                type="button"
            >
                {isOpen ? (
                    <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path d="m18 6-12 12M6 6l12 12" />
                    </svg>
                ) : (
                    <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" />
                        <path d="M8 9h8M8 13h5" />
                    </svg>
                )}
            </button>
        </>
    );
}
