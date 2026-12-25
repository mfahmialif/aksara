import React, { useState, useEffect, useRef, useCallback } from 'react';
import { usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

interface FlashAlertBannerProps {
    success?: string | null;
    error?: string | null;
    flashId?: string | null;
    duration?: number;
}

const dismissedFlashKeys = new Set<string>();

export default function FlashAlertBanner({
    success,
    error,
    flashId,
    duration = 5000,
}: FlashAlertBannerProps) {
    const { flash } = usePage<PageProps>().props;
    const resolvedId = flashId ?? flash?.id ?? null;
    const message = error || success;
    const type: 'success' | 'error' = error ? 'error' : 'success';
    const flashKey = message ? `${resolvedId || 'legacy'}:${type}:${message}` : null;

    const [isVisible, setIsVisible] = useState<boolean>(() =>
        Boolean(flashKey && !dismissedFlashKeys.has(flashKey))
    );
    const [isHovered, setIsHovered] = useState(false);

    const barRef = useRef<HTMLDivElement>(null);
    const remainingRef = useRef(duration);
    const lastTimestampRef = useRef<number | null>(null);
    const animFrameRef = useRef<number | null>(null);
    const activeFlashKeyRef = useRef<string | null>(flashKey);

    useEffect(() => {
        activeFlashKeyRef.current = flashKey;
    }, [flashKey]);

    const resetTimer = useCallback(() => {
        remainingRef.current = duration;
        lastTimestampRef.current = null;
        if (barRef.current) {
            barRef.current.style.width = '100%';
        }
    }, [duration]);

    const handleClose = useCallback(() => {
        if (activeFlashKeyRef.current) {
            dismissedFlashKeys.add(activeFlashKeyRef.current);
        }
        setIsVisible(false);
        if (animFrameRef.current) {
            cancelAnimationFrame(animFrameRef.current);
            animFrameRef.current = null;
        }
    }, []);

    // Only show when a genuinely new (non-dismissed) flash arrives
    useEffect(() => {
        if (flashKey && !dismissedFlashKeys.has(flashKey)) {
            setIsVisible(true);
            resetTimer();
        } else {
            setIsVisible(false);
        }
    }, [flashKey, resetTimer]);

    // Countdown loop with pause on hover
    useEffect(() => {
        if (!isVisible || !flashKey) {
            return;
        }

        if (isHovered) {
            lastTimestampRef.current = null;
            if (animFrameRef.current) {
                cancelAnimationFrame(animFrameRef.current);
                animFrameRef.current = null;
            }
            return;
        }

        const tick = (timestamp: number) => {
            if (!lastTimestampRef.current) {
                lastTimestampRef.current = timestamp;
            }

            const elapsed = timestamp - lastTimestampRef.current;
            lastTimestampRef.current = timestamp;

            remainingRef.current = Math.max(0, remainingRef.current - elapsed);
            const percent = Math.max(0, (remainingRef.current / duration) * 100);

            if (barRef.current) {
                barRef.current.style.width = `${percent}%`;
            }

            if (remainingRef.current <= 0) {
                handleClose();
            } else {
                animFrameRef.current = requestAnimationFrame(tick);
            }
        };

        animFrameRef.current = requestAnimationFrame(tick);

        return () => {
            if (animFrameRef.current) {
                cancelAnimationFrame(animFrameRef.current);
                animFrameRef.current = null;
            }
        };
    }, [isVisible, isHovered, flashKey, duration, handleClose]);

    if (!isVisible || !message) {
        return null;
    }

    const isSuccess = type === 'success';

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed top-[4.25rem] sm:top-20 right-3 left-3 sm:left-auto sm:w-[400px] z-[70] pointer-events-none select-none aksara-toast-enter"
        >
            <div
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onTouchStart={() => setIsHovered(true)}
                onTouchEnd={() => setIsHovered(false)}
                className={`pointer-events-auto relative overflow-hidden flex flex-col rounded-xl border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] ${
                    isSuccess ? 'bg-[#E9F9EE]' : 'bg-[#FFEAEA]'
                }`}
            >
                <div className="flex items-start justify-between gap-3 px-3.5 py-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                        <div
                            className={`w-7 h-7 rounded-lg border-[1.5px] border-neutral-900 flex items-center justify-center shrink-0 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] ${
                                isSuccess ? 'bg-[#7FBC8C]' : 'bg-[#FF6B6B]'
                            }`}
                        >
                            {isSuccess ? (
                                <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                            ) : (
                                <AlertTriangle className="w-4 h-4 text-neutral-900" />
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-heading font-bold uppercase tracking-wider text-neutral-600">
                                {isSuccess ? 'Berhasil' : 'Perhatian'}
                                {isHovered ? ' • Dijeda' : ''}
                            </p>
                            <p className="text-xs sm:text-sm font-semibold text-neutral-900 leading-snug break-words">
                                {message}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="p-1 rounded-lg hover:bg-neutral-900/10 text-neutral-700 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
                        title="Tutup pemberitahuan"
                        aria-label="Tutup"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Countdown Progress Bar */}
                <div className="h-1 w-full bg-neutral-900/10 overflow-hidden">
                    <div
                        ref={barRef}
                        className={`h-full will-change-[width] ${isSuccess ? 'bg-[#2E8540]' : 'bg-[#DC2626]'}`}
                        style={{ width: '100%' }}
                    />
                </div>
            </div>
        </div>
    );
}
