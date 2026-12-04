import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import AdminPageHeader from '../../../Components/AdminPageHeader';
import ChatWindow, { type ChatMessage } from '../../../Components/ChatWindow';
import Pagination, { type PaginationLink } from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

type ChatProps = {
    conversations: {
        data: { id: number; username: string; nis: string | null; unreadCount: number; lastMessageAt: string | null }[];
        links: PaginationLink[];
    };
    selectedConversation: { id: number; username: string } | null;
    currentUserId: number;
    messages: ChatMessage[];
};

const formatLastTime = (date: string | null): string =>
    date ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(date)) : 'Baru';

export default function AdminChatIndex({
    conversations,
    selectedConversation,
    currentUserId,
    messages,
}: ChatProps): ReactElement {
    return (
        <>
            <Head title="Chat pengguna" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <AdminPageHeader
                        description="Balas pesan dan pertanyaan layanan perpustakaan dari anggota secara langsung."
                        eyebrow="Layanan anggota"
                        title="Chat pengguna"
                    />

                    <div className="mt-6 grid items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
                        <aside
                            className={`overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
                                selectedConversation ? 'hidden lg:block' : 'block'
                            }`}
                        >
                            <div className="border-b border-slate-100 px-5 py-4">
                                <h2 className="text-sm font-semibold text-slate-900">Daftar percakapan</h2>
                                <p className="mt-0.5 text-xs text-slate-500">Pilih anggota untuk membaca atau membalas.</p>
                            </div>
                            <nav aria-label="Daftar percakapan" className="divide-y divide-slate-100">
                                {conversations.data.map((conversation) => {
                                    const active = selectedConversation?.id === conversation.id;

                                    return (
                                        <Link
                                            aria-current={active ? 'page' : undefined}
                                            className={`flex items-start gap-3 px-4 py-3.5 transition ${
                                                active
                                                    ? 'border-l-2 border-l-sky-700 bg-sky-50/70'
                                                    : 'hover:bg-slate-50'
                                            }`}
                                            href={`/admin/chat/${conversation.id}`}
                                            key={conversation.id}
                                        >
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                                                {conversation.username.slice(0, 1).toUpperCase()}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="truncate text-sm font-semibold text-slate-900">
                                                        {conversation.username}
                                                    </span>
                                                    <span className="shrink-0 text-[11px] text-slate-400 tabular-nums">
                                                        {formatLastTime(conversation.lastMessageAt)}
                                                    </span>
                                                </div>
                                                <div className="mt-1 flex items-center justify-between gap-2">
                                                    <span className="truncate text-xs text-slate-500">
                                                        {conversation.nis ? `NIS ${conversation.nis}` : 'Anggota'}
                                                    </span>
                                                    {conversation.unreadCount > 0 && (
                                                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-sky-800 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                                                            {conversation.unreadCount}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                                {conversations.data.length === 0 && (
                                    <p className="px-4 py-12 text-center text-sm text-slate-500">Belum ada percakapan masuk.</p>
                                )}
                            </nav>
                            {conversations.links.length > 2 && (
                                <div className="border-t border-slate-100 p-3">
                                    <Pagination links={conversations.links} />
                                </div>
                            )}
                        </aside>

                        <div className={selectedConversation ? 'block' : 'hidden lg:block'}>
                            {selectedConversation ? (
                                <>
                                    <Link
                                        className="mb-3 inline-flex min-h-10 items-center rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 lg:hidden"
                                        href="/admin/chat"
                                    >
                                        Kembali ke daftar percakapan
                                    </Link>
                                    <ChatWindow
                                        conversationId={selectedConversation.id}
                                        currentUserId={currentUserId}
                                        initialMessages={messages}
                                        postUrl={`/admin/chat/${selectedConversation.id}`}
                                        subtitle="Percakapan layanan anggota"
                                        title={selectedConversation.username}
                                    />
                                </>
                            ) : (
                                <div className="glass-card flex h-[28rem] flex-col items-center justify-center text-center">
                                    <p className="text-sm font-semibold text-slate-800">Pilih percakapan</p>
                                    <p className="mt-1 max-w-xs text-sm text-slate-500">
                                        Klik salah satu anggota di panel kiri untuk membuka riwayat pesan dan mengirim balasan.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
