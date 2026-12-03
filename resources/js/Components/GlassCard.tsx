import type { HTMLAttributes, ReactElement } from 'react';

type GlassCardProps = HTMLAttributes<HTMLElement>;

export default function GlassCard({ children, className = '', ...props }: GlassCardProps): ReactElement {
    return (
        <section {...props} className={`glass-card ${className}`}>
            {children}
        </section>
    );
}
