import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useEffect, useState } from 'react';

export type ChatMessage = {
    id: number;
    senderId: number;
    senderName: string;
    body: string;
    createdAt: string | null;
};

type ChatWindowProps = {
    title: string;
    conversationId: number;
    currentUserId: number;
    initialMessages: ChatMessage[];
    postUrl: string;
};

const formatTime = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(date)) : '';

export default function ChatWindow({
    title,
    conversationId,
    currentUserId,
    initialMessages,
    postUrl,
}: ChatWindowProps): ReactElement {
    const [messages, setMessages] = useState(initialMessages);
    const [realtimeEnabled, setRealtimeEnabled] = useState(false);
    const form = useForm({ body: '' });

    useEffect(() => {
        setMessages(initialMessages);
    }, [conversationId, initialMessages]);

    useEffect(() => {
        const echo = window.Echo;

        if (!echo) {
            setRealtimeEnabled(false);
            return;
        }

        setRealtimeEnabled(true);
        echo.private(`conversations.${conversationId}`).listen('.message.sent', (message: ChatMessage) => {
            setMessages((current) => current.some((existing) => existing.id === message.id)
                ? current
                : [...current, message]);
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
        <section aria-label={title} className="glass-card flex min-h-[32rem] flex-col p-0">
            <header className="border-b border-sky-100 px-5 py-4">
                <h2 className="font-bold text-slate-950">{title}</h2>
                <p className="mt-1 text-xs text-slate-500">{realtimeEnabled ? 'Pesan diperbarui langsung' : 'Realtime belum dikonfigurasi'}</p>
            </header>
            <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((message) => {
                    const mine = message.senderId === currentUserId;

                    return (
                        <article className={`flex ${mine ? 'justify-end' : 'justify-start'}`} key={message.id}>
                            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                                mine ? 'bg-sky-800 text-white' : 'border border-sky-100 bg-white/80 text-slate-900'
                            }`}>
                                <p className={`mb-1 text-xs font-semibold ${mine ? 'text-sky-100' : 'text-sky-900'}`}>{message.senderName}</p>
                                <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p>
                                <p className={`mt-2 text-right text-[11px] ${mine ? 'text-sky-100' : 'text-slate-500'}`}>{formatTime(message.createdAt)}</p>
                            </div>
                        </article>
                    );
                })}
                {messages.length === 0 && <p className="py-12 text-center text-sm text-slate-500">Belum ada pesan. Mulai percakapan di sini.</p>}
            </div>
            <form className="border-t border-sky-100 p-4" onSubmit={send}>
                <label className="sr-only" htmlFor="chat-message">Tulis pesan</label>
                <div className="flex items-end gap-2">
                    <textarea
                        className="min-h-12 flex-1 resize-y rounded-xl border border-sky-200 bg-white/80 px-4 py-3 text-sm outline-none focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
                        id="chat-message"
                        maxLength={5000}
                        onChange={(event) => form.setData('body', event.target.value)}
                        placeholder="Tulis pesan..."
                        required
                        rows={2}
                        value={form.data.body}
                    />
                    <button className="min-h-12 rounded-xl bg-sky-800 px-5 font-semibold text-white hover:bg-sky-900 disabled:opacity-60" disabled={form.processing || form.data.body.trim().length === 0} type="submit">
                        Kirim
                    </button>
                </div>
                {form.errors.body && <p className="mt-2 text-sm text-red-700">{form.errors.body}</p>}
            </form>
        </section>
    );
}
