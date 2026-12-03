import type { ReactElement } from 'react';
import GlassCard from './GlassCard';

type StatCardProps = {
    label: string;
    value: string | number;
    description?: string;
};

export default function StatCard({ label, value, description }: StatCardProps): ReactElement {
    return (
        <GlassCard className="flex h-full flex-col justify-between border-t-2 border-t-sky-700">
            <p className="text-sm font-semibold text-slate-600">{label}</p>
            <p className="mt-3 text-3xl font-bold tracking-tight text-sky-900">{value}</p>
            {description && <p className="mt-2 text-sm text-slate-500">{description}</p>}
        </GlassCard>
    );
}
