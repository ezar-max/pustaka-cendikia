import { Head } from '@inertiajs/react';
import type { ReactElement } from 'react';
import ChatWindow, { type ChatMessage } from '../../Components/ChatWindow';
import UserLayout from '../../Layouts/UserLayout';

type UserChatProps = {
    conversationId: number;
    currentUserId: number;
    messages: ChatMessage[];
};

export default function UserAdminChat({ conversationId, currentUserId, messages }: UserChatProps): ReactElement {
    return (
        <>
            <Head title="Chat Admin" />
            <UserLayout>
                <main className="mx-auto max-w-5xl">
                    <header className="mb-5">
                        <p className="text-sm font-semibold text-sky-800">Pusat bantuan</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Chat Admin</h1>
                    </header>
                    <ChatWindow
                        conversationId={conversationId}
                        currentUserId={currentUserId}
                        initialMessages={messages}
                        postUrl="/chat-admin"
                        title="Percakapan dengan admin"
                    />
                </main>
            </UserLayout>
        </>
    );
}
