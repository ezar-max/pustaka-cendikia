import type { ReactElement, ReactNode } from 'react';

export type DataTableColumn<Row> = {
    key: keyof Row | string;
    label: string;
    align?: 'left' | 'right';
    className?: string;
    render?: (row: Row, index: number) => ReactNode;
};

type DataTableProps<Row extends object> = {
    columns: DataTableColumn<Row>[];
    rows: Row[];
    emptyTitle?: string;
    emptyMessage?: string;
};

function cellValue<Row extends object>(row: Row, column: DataTableColumn<Row>, index: number): ReactNode {
    if (column.render) {
        return column.render(row, index);
    }

    const record = row as Record<string, unknown>;
    return String(record[String(column.key)] ?? '—');
}

export default function DataTable<Row extends object>({
    columns,
    rows,
    emptyTitle = 'Belum ada data',
    emptyMessage = 'Data yang sesuai belum tersedia saat ini.',
}: DataTableProps<Row>): ReactElement {
    if (rows.length === 0) {
        return (
            <div className="glass-card py-14 text-center" role="status">
                <p className="text-sm font-semibold text-slate-800">{emptyTitle}</p>
                <p className="mt-1 text-sm text-slate-500">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div>
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:block">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                        <thead className="border-b border-slate-200/80 bg-slate-50/90">
                            <tr>
                                {columns.map((column) => (
                                    <th
                                        className={`px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 ${
                                            column.align === 'right' ? 'text-right' : 'text-left'
                                        }`}
                                        key={String(column.key)}
                                        scope="col"
                                    >
                                        {column.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.map((row, rowIndex) => (
                                <tr className="data-row align-middle" key={rowIndex}>
                                    {columns.map((column) => (
                                        <td
                                            className={`px-5 py-3.5 text-slate-700 ${
                                                column.align === 'right' ? 'text-right' : 'text-left'
                                            } ${column.className ?? ''}`}
                                            key={String(column.key)}
                                        >
                                            {cellValue(row, column, rowIndex)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <div className="grid gap-3 lg:hidden">
                {rows.map((row, rowIndex) => (
                    <article className="glass-card space-y-3 p-4" key={rowIndex}>
                        {columns.map((column) => (
                            <div
                                className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2.5 text-sm last:border-b-0 last:pb-0"
                                key={String(column.key)}
                            >
                                <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-400">{column.label}</span>
                                <div className="min-w-0 text-right text-slate-800">{cellValue(row, column, rowIndex)}</div>
                            </div>
                        ))}
                    </article>
                ))}
            </div>
        </div>
    );
}
