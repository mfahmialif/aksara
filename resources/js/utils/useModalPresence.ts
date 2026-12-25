import { RefObject, useEffect, useRef, useState } from 'react';
import { isTopmostOverlay, lockBodyScroll, unlockBodyScroll } from './modalScrollLock';

interface UseModalPresenceOptions {
    exitDurationMs?: number;
    lockScroll?: boolean;
}

/**
 * Keeps a modal/drawer/lightbox mounted cleanly during its CSS exit transition
 * and manages body scroll locking until the exit animation completes.
 */
export function useModalPresence(
    isOpen: boolean,
    { exitDurationMs = 195, lockScroll = true }: UseModalPresenceOptions = {}
) {
    const [shouldRender, setShouldRender] = useState(isOpen);
    const [isExiting, setIsExiting] = useState(false);
    const shouldRenderRef = useRef(isOpen);
    const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (exitTimerRef.current) {
            clearTimeout(exitTimerRef.current);
            exitTimerRef.current = null;
        }

        if (isOpen) {
            shouldRenderRef.current = true;
            setShouldRender(true);
            setIsExiting(false);
            return;
        }

        if (shouldRenderRef.current) {
            setIsExiting(true);
            exitTimerRef.current = setTimeout(() => {
                shouldRenderRef.current = false;
                setShouldRender(false);
                setIsExiting(false);
                exitTimerRef.current = null;
            }, exitDurationMs);
        }

        return () => {
            if (exitTimerRef.current) {
                clearTimeout(exitTimerRef.current);
                exitTimerRef.current = null;
            }
        };
    }, [isOpen, exitDurationMs]);

    useEffect(() => {
        if (!lockScroll || !shouldRender) return;
        lockBodyScroll();
        return () => {
            unlockBodyScroll();
        };
    }, [lockScroll, shouldRender]);

    return { shouldRender, isExiting };
}

/**
 * Closes only the topmost active `[data-aksara-overlay="true"]` overlay on Escape.
 */
export function useOverlayEscape(
    isActive: boolean,
    overlayRef: RefObject<HTMLElement | null>,
    onClose: () => void,
    canClose = true
) {
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    });

    useEffect(() => {
        if (!isActive || !canClose) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            if (!isTopmostOverlay(overlayRef.current)) return;

            e.preventDefault();
            e.stopPropagation();
            onCloseRef.current();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isActive, canClose, overlayRef]);
}
