import type { HTMLAttributes, ReactElement } from 'react';

type GlassCardProps = HTMLAttributes<HTMLDivElement>;

export default function GlassCard({ children, className = '', ...props }: GlassCardProps): ReactElement {
    return (
        <div {...props} className={`glass-card ${className}`}>
            {children}
        </div>
    );
}
