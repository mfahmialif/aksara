import React from 'react';

interface NeoCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    color?: string;
    shadowSize?: 'sm' | 'md' | 'lg';
    hoverEffect?: boolean;
}

export default function NeoCard({
    children,
    color = 'bg-white',
    shadowSize = 'md',
    hoverEffect = false,
    className = '',
    ...props
}: NeoCardProps) {
    const shadowMap = {
        sm: 'shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]',
        md: 'shadow-[3px_3px_0px_0px_rgba(23,23,23,1)]',
        lg: 'shadow-[4px_4px_0px_0px_rgba(23,23,23,1)]',
    };

    return (
        <div
            className={`
                rounded-xl border-[1.5px] border-neutral-900 aksara-card-enter
                ${color}
                ${shadowMap[shadowSize]}
                ${hoverEffect ? 'transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(23,23,23,1)]' : ''}
                ${className}
            `}
            {...props}
        >
            {children}
        </div>
    );
}
