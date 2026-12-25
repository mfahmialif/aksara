import React from 'react';

interface NeoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'yellow' | 'purple' | 'mint' | 'coral' | 'sky' | 'white' | 'black' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
    children: React.ReactNode;
}

export default function NeoButton({
    variant = 'yellow',
    size = 'md',
    fullWidth = false,
    className = '',
    children,
    disabled,
    ...props
}: NeoButtonProps) {
    const variantClasses = {
        yellow: 'bg-[#FFE066] text-neutral-900 hover:bg-[#ffe785]',
        purple: 'bg-[#B6A0F5] text-neutral-900 hover:bg-[#c5b3f8]',
        mint: 'bg-[#8CE0A4] text-neutral-900 hover:bg-[#9fe8b4]',
        coral: 'bg-[#FF7E7E] text-neutral-900 hover:bg-[#ff9494]',
        sky: 'bg-[#7CE0F4] text-neutral-900 hover:bg-[#96e7f7]',
        white: 'bg-white text-neutral-900 hover:bg-neutral-50',
        black: 'bg-neutral-900 text-white hover:bg-neutral-800',
        danger: 'bg-rose-500 text-white hover:bg-rose-600',
    };

    const sizeClasses = {
        sm: 'px-3 py-1.5 text-xs font-bold rounded-lg',
        md: 'px-4 py-2 text-sm font-bold rounded-xl',
        lg: 'px-6 py-3 text-base font-bold rounded-xl',
    };

    return (
        <button
            disabled={disabled}
            className={`
                inline-flex items-center justify-center gap-2
                border-[1.5px] border-neutral-900
                shadow-[2.5px_2.5px_0px_0px_rgba(23,23,23,1)]
                font-heading tracking-tight
                transition-all duration-150 ease-out
                cursor-pointer select-none
                ${disabled ? 'opacity-50 cursor-not-allowed shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]' : 'hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] active:translate-x-[2.5px] active:translate-y-[2.5px] active:shadow-none'}
                ${variantClasses[variant]}
                ${sizeClasses[size]}
                ${fullWidth ? 'w-full' : ''}
                ${className}
            `}
            {...props}
        >
            {children}
        </button>
    );
}
