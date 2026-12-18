import { useForm } from '@inertiajs/react';
import '../echo';
import type { FormEvent, ReactElement } from 'react';
import { useEffect, useRef, useState } from 'react';

export type ChatMessage = {
    id: number;
    senderId: number;
    senderName: string;
    body: string;
    createdAt: string | null;
};

type ChatWindowProps = {
    title: string;
    subtitle?: string;
    conversationId: number;
    currentUserId: number;
    initialMessages: ChatMessage[];
    postUrl: string;
};

const formatTime = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(date)) : '';

export default function ChatWindow({
    title,
    subtitle,
    conversationId,
    currentUserId,
    initialMessages,
    postUrl,
}: ChatWindowProps): ReactElement {
    const [messages, setMessages] = useState(initialMessages);
    const [realtimeEnabled, setRealtimeEnabled] = useState(false);
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const form = useForm({ body: '' });

    useEffect(() => {
        setMessages(initialMessages);
    }, [conversationId, initialMessages]);

    useEffect(() => {
        const container = scrollRef.current;
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, [messages.length, conversationId]);

    useEffect(() => {
        const echo = window.Echo;

        if (!echo) {
            setRealtimeEnabled(false);
            return;
        }

        setRealtimeEnabled(true);
        echo.private(`conversations.${conversationId}`).listen('.message.sent', (message: ChatMessage) => {
            setMessages((current) =>
                current.some((existing) => existing.id === message.id) ? current : [...current, message],
            );
        });

        return () => {
            echo.leave(`conversations.${conversationId}`);
        };
    }, [conversationId]);

    const send = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(postUrl, {
            preserveScroll: true,
            onSuccess: () => form.reset('body'),
        });
    };

    return (
        <section
            aria-label={title}
            className="flex h-[34rem] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:h-[calc(100dvh-13.5rem)] lg:min-h-[32rem]"
        >
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-slate-900">{title}</h2>
                    {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
                    <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${realtimeEnabled ? 'bg-sky-500' : 'bg-slate-400'}`}
                    />
                    {realtimeEnabled ? 'Realtime aktif' : 'Mode standar'}
                </span>
            </header>
            <div aria-live="polite" className="flex-1 space-y-3.5 overflow-y-auto bg-slate-50/40 p-5" ref={scrollRef}>
                {messages.map((message) => {
                    const mine = message.senderId === currentUserId;

                    return (
                        <article className={`flex ${mine ? 'justify-end' : 'justify-start'}`} key={message.id}>
                            <div
                                className={`max-w-[82%] rounded-2xl px-4 py-3 shadow-xs ${
                                    mine
                                        ? 'rounded-br-md bg-sky-800 text-white'
                                        : 'rounded-bl-md border border-slate-200/80 bg-white text-slate-900'
                                }`}
                            >
                                <div className="mb-1 flex items-center justify-between gap-4">
                                    <p className={`text-xs font-semibold ${mine ? 'text-sky-100' : 'text-sky-800'}`}>
                                        {message.senderName}
                                    </p>
                                </div>
                                <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p>
                                <p className={`mt-1.5 text-right text-[11px] tabular-nums ${mine ? 'text-sky-100/80' : 'text-slate-400'}`}>
                                    {formatTime(message.createdAt)}
                                </p>
                            </div>
                        </article>
                    );
                })}
                {messages.length === 0 && (
                    <div className="flex h-full items-center justify-center">
                        <div className="text-center">
                            <p className="text-sm font-semibold text-slate-700">Belum ada pesan</p>
                            <p className="mt-1 text-sm text-slate-500">Mulai percakapan dengan mengirim pesan di bawah.</p>
                        </div>
                    </div>
                )}
            </div>
            <form className="border-t border-slate-200/80 bg-white p-4" onSubmit={send}>
                <label className="sr-only" htmlFor="chat-message">
                    Tulis pesan
                </label>
                <div className="flex items-end gap-3">
                    <textarea
                        className="control-surface min-h-11 flex-1 resize-none"
                        id="chat-message"
                        maxLength={5000}
                        onChange={(event) => form.setData('body', event.target.value)}
                        placeholder="Tulis balasan untuk anggota..."
                        required
                        rows={2}
                        value={form.data.body}
                    />
                    <button
                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-900 disabled:opacity-50"
                        disabled={form.processing || form.data.body.trim().length === 0}
                        type="submit"
                    >
                        {form.processing ? 'Mengirim...' : 'Kirim'}
                    </button>
                </div>
                {form.errors.body && <p className="mt-2 text-xs font-medium text-rose-700">{form.errors.body}</p>}
            </form>
        </section>
    );
}
