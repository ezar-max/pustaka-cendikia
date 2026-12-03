import { Head, Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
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

export default function AdminChatIndex({ conversations, selectedConversation, currentUserId, messages }: ChatProps): ReactElement {
    return (
        <>
            <Head title="Chat pengguna" />
            <AdminLayout>
                <main className="mx-auto max-w-7xl">
                    <header className="mb-5">
                        <p className="text-sm font-semibold text-sky-800">Layanan anggota</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Chat pengguna</h1>
                    </header>
                    <div className="grid gap-4 lg:grid-cols-[19rem_minmax(0,1fr)]">
                        <aside className={`glass-card h-fit ${selectedConversation ? 'hidden lg:block' : 'block'}`}>
                            <h2 className="font-bold text-slate-950">Percakapan</h2>
                            <nav aria-label="Daftar percakapan" className="mt-3 grid gap-2">
                                {conversations.data.map((conversation) => (
                                    <Link
                                        aria-current={selectedConversation?.id === conversation.id ? 'page' : undefined}
                                        className={`rounded-xl p-3 ${
                                            selectedConversation?.id === conversation.id ? 'bg-sky-100' : 'hover:bg-white/70'
                                        }`}
                                        href={`/admin/chat/${conversation.id}`}
                                        key={conversation.id}
                                    >
                                        <span className="block font-semibold text-slate-900">{conversation.username}</span>
                                        <span className="mt-1 block text-xs text-slate-500">{conversation.nis ? `NIS ${conversation.nis}` : 'Anggota'}</span>
                                        {conversation.unreadCount > 0 && <span className="mt-2 inline-flex rounded-full bg-sky-800 px-2 py-0.5 text-xs font-semibold text-white">{conversation.unreadCount} belum dibaca</span>}
                                    </Link>
                                ))}
                                {conversations.data.length === 0 && <p className="py-6 text-center text-sm text-slate-500">Belum ada percakapan.</p>}
                            </nav>
                            <div className="mt-4"><Pagination links={conversations.links} /></div>
                        </aside>
                        <div className={selectedConversation ? 'block' : 'hidden lg:block'}>
                            {selectedConversation ? (
                                <>
                                    <Link className="mb-3 inline-flex min-h-10 items-center text-sm font-semibold text-sky-800 hover:underline lg:hidden" href="/admin/chat">Kembali ke daftar percakapan</Link>
                                    <ChatWindow
                                        conversationId={selectedConversation.id}
                                        currentUserId={currentUserId}
                                        initialMessages={messages}
                                        postUrl={`/admin/chat/${selectedConversation.id}`}
                                        title={`Percakapan dengan ${selectedConversation.username}`}
                                    />
                                </>
                            ) : (
                                <div className="glass-card flex min-h-64 items-center justify-center text-center text-sm text-slate-600">
                                    Pilih percakapan untuk melihat dan membalas pesan.
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
