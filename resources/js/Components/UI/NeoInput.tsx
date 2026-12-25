import React from 'react';

interface NeoInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
}

export function NeoInput({
    label,
    error,
    helperText,
    className = '',
    id,
    ...props
}: NeoInputProps) {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5 font-heading">
                    {label}
                </label>
            )}
            <input
                id={inputId}
                className={`
                    w-full px-3.5 py-2.5 bg-white text-neutral-900
                    rounded-lg border-[1.5px] border-neutral-900
                    shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]
                    focus:outline-none focus:shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] focus:bg-[#FFFDF8]
                    transition-all duration-150 font-medium text-sm
                    placeholder:text-neutral-400
                    disabled:bg-neutral-100 disabled:opacity-75 disabled:cursor-not-allowed
                    ${error ? 'border-rose-500 shadow-[2px_2px_0px_0px_rgba(244,63,94,1)]' : ''}
                    ${className}
                `}
                {...props}
            />
            {error && <p className="mt-1 text-xs font-semibold text-rose-600">{error}</p>}
            {helperText && !error && <p className="mt-1 text-xs text-neutral-500 font-medium">{helperText}</p>}
        </div>
    );
}

interface NeoTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    helperText?: string;
}

export function NeoTextarea({
    label,
    error,
    helperText,
    className = '',
    id,
    ...props
}: NeoTextareaProps) {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5 font-heading">
                    {label}
                </label>
            )}
            <textarea
                id={inputId}
                className={`
                    w-full px-3.5 py-2.5 bg-white text-neutral-900
                    rounded-lg border-[1.5px] border-neutral-900
                    shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]
                    focus:outline-none focus:shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] focus:bg-[#FFFDF8]
                    transition-all duration-150 font-medium text-sm
                    placeholder:text-neutral-400
                    disabled:bg-neutral-100 disabled:opacity-75 disabled:cursor-not-allowed
                    ${error ? 'border-rose-500 shadow-[2px_2px_0px_0px_rgba(244,63,94,1)]' : ''}
                    ${className}
                `}
                {...props}
            />
            {error && <p className="mt-1 text-xs font-semibold text-rose-600">{error}</p>}
            {helperText && !error && <p className="mt-1 text-xs text-neutral-500 font-medium">{helperText}</p>}
        </div>
    );
}

export interface NeoSelectOption {
    value: string | number;
    label: string;
    disabled?: boolean;
}

export interface NeoSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    helperText?: string;
    options?: NeoSelectOption[];
    children?: React.ReactNode;
}

export function NeoSelect({
    label,
    error,
    helperText,
    className = '',
    options,
    children,
    id,
    ...props
}: NeoSelectProps) {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5 font-heading">
                    {label}
                </label>
            )}
            <select
                id={inputId}
                className={`
                    w-full px-3.5 py-2.5 bg-white text-neutral-900
                    rounded-lg border-[1.5px] border-neutral-900
                    shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]
                    focus:outline-none focus:shadow-[3px_3px_0px_0px_rgba(23,23,23,1)]
                    transition-all duration-150 font-semibold text-sm
                    cursor-pointer
                    ${error ? 'border-rose-500 shadow-[2px_2px_0px_0px_rgba(244,63,94,1)]' : ''}
                    ${className}
                `}
                {...props}
            >
                {options && options.map((opt) => (
                    <option key={opt.value} value={opt.value} disabled={opt.disabled} className="text-neutral-900 bg-white py-1">
                        {opt.label}
                    </option>
                ))}
                {children}
            </select>
            {error && <p className="mt-1 text-xs font-semibold text-rose-600">{error}</p>}
            {helperText && !error && <p className="mt-1 text-xs text-neutral-500 font-medium">{helperText}</p>}
        </div>
    );
}

export interface NeoBadgeProps {
    children: React.ReactNode;
    variant?: 'yellow' | 'purple' | 'mint' | 'coral' | 'sky' | 'pink' | 'orange' | 'white' | 'gray';
    className?: string;
}

export function NeoBadge({
    children,
    variant = 'yellow',
    className = '',
}: NeoBadgeProps) {
    const colors = {
        yellow: 'bg-[#FFE066] text-neutral-900',
        purple: 'bg-[#D7CCFA] text-neutral-900',
        mint: 'bg-[#BDEFD0] text-neutral-900',
        coral: 'bg-[#FFD0D0] text-neutral-900',
        sky: 'bg-[#BDEEF9] text-neutral-900',
        pink: 'bg-[#FFD1DF] text-neutral-900',
        orange: 'bg-[#FFE0B5] text-neutral-900',
        white: 'bg-white text-neutral-900',
        gray: 'bg-neutral-200 text-neutral-800',
    };

    return (
        <span
            className={`
                inline-flex items-center gap-1 px-2.5 py-0.5
                rounded-full border-[1.5px] border-neutral-900
                shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]
                text-[11px] font-bold tracking-wide
                font-heading
                ${colors[variant]}
                ${className}
            `}
        >
            {children}
        </span>
    );
}
