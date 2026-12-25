import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useModalPresence, useOverlayEscape } from '@/utils/useModalPresence';

interface NeoModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

const maxWidthClasses: Record<'sm' | 'md' | 'lg' | 'xl' | '2xl', string> = {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-xl',
    '2xl': 'sm:max-w-2xl',
};

export default function NeoModal({
    isOpen,
    onClose,
    title,
    children,
    maxWidth = 'md',
}: NeoModalProps) {
    const overlayRef = useRef<HTMLDivElement>(null);
    const { shouldRender, isExiting } = useModalPresence(isOpen, {
        exitDurationMs: 195,
        lockScroll: true,
    });

    useOverlayEscape(shouldRender, overlayRef, onClose, !isExiting && isOpen);

    if (!shouldRender) return null;

    const modalContent = (
        <div
            ref={overlayRef}
            data-aksara-overlay="true"
            data-aksara-exiting={isExiting ? 'true' : undefined}
            role="dialog"
            aria-modal="true"
            className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-neutral-950/50 backdrop-blur-[2px] overscroll-contain ${
                isExiting ? 'aksara-backdrop-exit pointer-events-none' : 'aksara-backdrop-enter'
            }`}
            onClick={() => {
                if (!isExiting) onClose();
            }}
        >
            {/* Modal Dialog Container */}
            <div
                className={`
                    relative w-full ${maxWidthClasses[maxWidth]} bg-[#FAF8F4]
                    rounded-t-2xl sm:rounded-2xl
                    border-t-[1.5px] border-x-[1.5px] sm:border-[1.5px] border-neutral-900 border-b-0 sm:border-b-[1.5px]
                    shadow-[0px_-4px_0px_0px_rgba(23,23,23,1)] sm:shadow-[5px_5px_0px_0px_rgba(23,23,23,1)]
                    p-5 sm:p-6 z-10 max-h-[88vh] sm:max-h-[90vh] overflow-y-auto
                    overscroll-contain
                    ${isExiting ? 'aksara-modal-exit' : 'aksara-modal-enter'}
                `}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Mobile Drag Handle Indicator */}
                <div className="w-12 h-1.5 bg-neutral-300 rounded-full mx-auto mb-3 sm:hidden shrink-0" />

                <div className="flex items-center justify-between pb-3 sm:pb-3.5 mb-4 border-b border-neutral-900/20">
                    <h3 className="text-lg sm:text-xl font-bold text-neutral-900 font-heading tracking-tight">
                        {title}
                    </h3>
                    <button
                        type="button"
                        onClick={() => {
                            if (!isExiting) onClose();
                        }}
                        className="p-1.5 rounded-lg border-[1.5px] border-neutral-900 bg-white hover:bg-[#FFD0D0] transition-all shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 cursor-pointer"
                        title="Tutup (Esc)"
                    >
                        <X className="w-4 h-4 text-neutral-900" />
                    </button>
                </div>

                <div>{children}</div>
            </div>
        </div>
    );

    if (typeof document !== 'undefined') {
        return createPortal(modalContent, document.body);
    }

    return modalContent;
}
