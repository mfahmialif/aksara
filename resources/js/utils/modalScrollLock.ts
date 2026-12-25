let modalCount = 0;

function hasVisibleModalOverlay(): boolean {
    if (typeof document === 'undefined') return false;
    return Boolean(document.querySelector('[data-aksara-overlay="true"], .fixed.inset-0.z-50, [role="dialog"]'));
}

export function isTopmostOverlay(element: HTMLElement | null): boolean {
    if (typeof document === 'undefined' || !element) return false;
    const overlays = Array.from(
        document.querySelectorAll<HTMLElement>('[data-aksara-overlay="true"]:not([data-aksara-exiting="true"])')
    );
    if (overlays.length === 0) return false;
    return overlays[overlays.length - 1] === element;
}

export function lockBodyScroll(): void {
    if (typeof document === 'undefined') return;

    modalCount++;
    if (modalCount === 1) {
        const beforeWidth = document.documentElement.clientWidth;

        document.documentElement.classList.add('modal-open');
        document.body.classList.add('modal-open');

        // Only compensate scrollbar width if scrollbar-gutter: stable didn't already reserve it
        const afterWidth = document.documentElement.clientWidth;
        const shift = afterWidth - beforeWidth;
        if (shift > 0) {
            document.body.style.paddingRight = `${shift}px`;
        }
    }
}

export function forceUnlockBodyScroll(): void {
    if (typeof document === 'undefined') return;

    modalCount = 0;
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    document.documentElement.style.removeProperty('overflow');
    document.documentElement.style.removeProperty('height');
    document.body.style.removeProperty('overflow');
    document.body.style.removeProperty('padding-right');
    document.body.style.removeProperty('height');
    document.body.style.removeProperty('touch-action');
}

export function unlockBodyScroll(): void {
    if (typeof document === 'undefined') return;

    modalCount = Math.max(0, modalCount - 1);
    if (modalCount === 0) {
        forceUnlockBodyScroll();
    } else {
        setTimeout(() => {
            if (!hasVisibleModalOverlay()) {
                forceUnlockBodyScroll();
            }
        }, 60);
    }
}

if (typeof window !== 'undefined') {
    window.addEventListener('popstate', () => {
        setTimeout(() => {
            if (!hasVisibleModalOverlay()) {
                forceUnlockBodyScroll();
            }
        }, 250);
    });
}
