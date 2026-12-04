import type { ReactElement, ReactNode } from 'react';
import { useEffect } from 'react';

type ModalProps = {
    open: boolean;
    title: string;
    description?: string;
    children: ReactNode;
    onClose: () => void;
};

export default function Modal({ open, title, description, children, onClose }: ModalProps): ReactElement | null {
    useEffect(() => {
        if (!open) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <section
                aria-labelledby="modal-title"
                aria-modal="true"
                className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-950/20"
                role="dialog"
            >
                <header className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900" id="modal-title">
                            {title}
                        </h2>
                        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
                    </div>
                    <button
                        aria-label="Tutup dialog"
                        className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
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
