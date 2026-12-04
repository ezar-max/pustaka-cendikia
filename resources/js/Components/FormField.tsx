import type { InputHTMLAttributes, ReactElement } from 'react';

type FormFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
    id: string;
    label: string;
    error?: string;
    hint?: string;
};

export default function FormField({
    id,
    label,
    error,
    hint,
    className = '',
    ...inputProps
}: FormFieldProps): ReactElement {
    const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;

    return (
        <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700" htmlFor={id}>
                {label}
            </label>
            <input
                {...inputProps}
                aria-describedby={describedBy}
                aria-invalid={Boolean(error)}
                className={`control-surface min-h-11 ${error ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15' : ''} ${className}`}
                id={id}
            />
            {hint && (
                <p className="text-xs leading-5 text-slate-500" id={`${id}-hint`}>
                    {hint}
                </p>
            )}
            {error && (
                <p className="text-xs font-medium text-rose-700" id={`${id}-error`}>
                    {error}
                </p>
            )}
        </div>
    );
}
