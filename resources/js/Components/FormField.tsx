import type { InputHTMLAttributes, ReactElement } from 'react';

type FormFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
    id: string;
    label: string;
    error?: string;
};

export default function FormField({ id, label, error, className = '', ...inputProps }: FormFieldProps): ReactElement {
    return (
        <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800" htmlFor={id}>
                {label}
            </label>
            <input
                {...inputProps}
                aria-describedby={error ? `${id}-error` : undefined}
                aria-invalid={Boolean(error)}
                className={`min-h-12 w-full rounded-xl border border-sky-200 bg-white/80 px-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-100 ${className}`}
                id={id}
            />
            {error && (
                <p className="text-sm text-red-700" id={`${id}-error`}>
                    {error}
                </p>
            )}
        </div>
    );
}
