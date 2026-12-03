import type { ReactElement, ReactNode } from 'react';

export type DataTableColumn<Row> = {
    key: keyof Row;
    label: string;
    render?: (row: Row) => ReactNode;
};

type DataTableProps<Row extends object> = {
    columns: DataTableColumn<Row>[];
    rows: Row[];
    emptyMessage?: string;
};

function cellValue<Row extends object>(row: Row, column: DataTableColumn<Row>): ReactNode {
    return column.render ? column.render(row) : String(row[column.key] ?? '—');
}

export default function DataTable<Row extends object>({
    columns,
    rows,
    emptyMessage = 'Belum ada data.',
}: DataTableProps<Row>): ReactElement {
    if (rows.length === 0) {
        return (
            <div className="glass-card py-10 text-center text-sm text-slate-600" role="status">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div>
            <div className="glass-card hidden overflow-x-auto p-0 lg:block">
                <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-sky-50/80 text-slate-700">
                        <tr>
                            {columns.map((column) => (
                                <th className="px-5 py-4 font-semibold" key={String(column.key)} scope="col">
                                    {column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100">
                        {rows.map((row, rowIndex) => (
                            <tr className="data-row align-top" key={rowIndex}>
                                {columns.map((column) => (
                                    <td className="px-5 py-4 text-slate-700" key={String(column.key)}>
                                        {cellValue(row, column)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="grid gap-3 lg:hidden">
                {rows.map((row, rowIndex) => (
                    <article className="glass-card space-y-3" key={rowIndex}>
                        {columns.map((column) => (
                            <div className="flex items-start justify-between gap-4 text-sm" key={String(column.key)}>
                                <span className="shrink-0 font-medium text-slate-500">{column.label}</span>
                                <span className="text-right text-slate-800">{cellValue(row, column)}</span>
                            </div>
                        ))}
                    </article>
                ))}
            </div>
        </div>
    );
}
