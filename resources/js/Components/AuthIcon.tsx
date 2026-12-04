import type { ReactElement } from 'react';

type AuthIconProps = {
    name: 'book' | 'card' | 'lock' | 'eye' | 'eye-off' | 'user' | 'mail' | 'shield' | 'arrow' | 'back' | 'help' | 'library' | 'quote' | 'move' | 'check';
    className?: string;
};

export default function AuthIcon({ name, className = 'h-4 w-4' }: AuthIconProps): ReactElement {
    const paths: Record<AuthIconProps['name'], ReactElement> = {
        book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /><path d="m9 12 2 2 4-4" /></>,
        card: <><rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20" /><path d="M6 15h2" /></>,
        lock: <><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
        eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
        'eye-off': <><path d="m3 3 18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c6.5 0 10 8 10 8a18 18 0 0 1-2.1 3.1M6.2 6.2C3.5 8.1 2 12 2 12s3.5 8 10 8a9.8 9.8 0 0 0 4.1-.9" /></>,
        user: <><path d="M20 21a8 8 0 0 0-16 0" /><circle cx="12" cy="7" r="4" /></>,
        mail: <><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.9 5.7a2 2 0 0 1-2.2 0L2 7" /></>,
        shield: <><path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8Z" /><path d="m9 12 2 2 4-4" /></>,
        arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
        back: <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
        help: <><circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 1 1 5.8 1c-.8 1.2-2.9 1.8-2.9 3" /><path d="M12 17h.01" /></>,
        library: <><path d="M3 21h18" /><path d="M5 21V5l4-2v18M9 21V3l4 2v16M13 21V7l4-2v16M17 21V5l4 2v14" /></>,
        quote: <><path d="M3 21c3 0 7-1 7-8V5H3v8h4c0 4-1 6-4 8ZM14 21c3 0 7-1 7-8V5h-7v8h4c0 4-1 6-4 8Z" /></>,
        move: <><path d="M12 2v20M2 12h20" /><path d="m8 6 4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4" /></>,
        check: <><circle cx="12" cy="12" r="10" /><path d="m8 12 3 3 5-6" /></>,
    };

    return (
        <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
            {paths[name]}
        </svg>
    );
}
