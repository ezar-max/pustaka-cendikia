import type { ReactElement, ReactNode } from 'react';

type ModalProps = {
    open: boolean;
    title: string;
    children: ReactNode;
    onClose: () => void;
};

export default function Modal({ open, title, children, onClose }: ModalProps): ReactElement | null {
    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <section aria-labelledby="modal-title" aria-modal="true" className="glass-card w-full max-w-lg shadow-2xl" role="dialog">
                <header className="flex items-start justify-between gap-4">
                    <h2 className="text-xl font-bold text-slate-950" id="modal-title">
                        {title}
                    </h2>
                    <button
                        aria-label="Tutup dialog"
                        className="min-h-11 rounded-xl border border-sky-200 bg-white/70 px-4 text-sm font-semibold text-sky-900"
                        onClick={onClose}
                        type="button"
                    >
                        Tutup
                    </button>
                </header>
                <div className="mt-5">{children}</div>
            </section>
        </div>
    );
}
