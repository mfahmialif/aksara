import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    prompt(): Promise<void>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let pwaInitialized = false;
const listeners = new Set<() => void>();

function notifyListeners(): void {
    listeners.forEach((cb) => cb());
}

export function isStandalonePwa(): boolean {
    if (typeof window === 'undefined') return false;

    const matchStandalone =
        window.matchMedia?.('(display-mode: standalone)').matches ||
        window.matchMedia?.('(display-mode: minimal-ui)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (matchStandalone) {
        try {
            sessionStorage.setItem('aksara_pwa_standalone', '1');
        } catch {
            // ignore storage quota/privacy mode
        }
        return true;
    }

    try {
        return sessionStorage.getItem('aksara_pwa_standalone') === '1';
    } catch {
        return false;
    }
}

export function isIosSafari(): boolean {
    if (typeof window === 'undefined') return false;
    const ua = window.navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
    return isIos && !isStandalonePwa();
}

export function initPwa(): void {
    if (typeof window === 'undefined' || pwaInitialized) return;
    pwaInitialized = true;

    // Cache standalone status early if launched in standalone mode
    isStandalonePwa();

    window.addEventListener('beforeinstallprompt', (e: Event) => {
        e.preventDefault();
        deferredPrompt = e as BeforeInstallPromptEvent;
        notifyListeners();
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        try {
            localStorage.setItem('aksara_pwa_installed', '1');
        } catch {
            // ignore
        }
        notifyListeners();
    });

    if ('serviceWorker' in navigator) {
        const registerSw = () => {
            navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
                // ignore registration failure on unsupported environments
            });
        };

        if (document.readyState === 'complete') {
            registerSw();
        } else {
            window.addEventListener('load', registerSw, { once: true });
        }
    }
}

export async function triggerPwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!deferredPrompt) return 'unavailable';
    try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
            deferredPrompt = null;
        }
        notifyListeners();
        return choice.outcome;
    } catch {
        return 'unavailable';
    }
}

export function usePwaInstall() {
    const [, setTick] = useState(0);
    const [showIosGuide, setShowIosGuide] = useState(false);

    useEffect(() => {
        initPwa();
        const update = () => setTick((t) => t + 1);
        listeners.add(update);
        return () => {
            listeners.delete(update);
        };
    }, []);

    const standalone = isStandalonePwa();
    const ios = isIosSafari();
    const canPrompt = Boolean(deferredPrompt);

    const handleInstallClick = async () => {
        if (deferredPrompt) {
            await triggerPwaInstall();
            return;
        }
        if (ios) {
            setShowIosGuide(true);
        }
    };

    return {
        isStandalone: standalone,
        isIos: ios,
        canPrompt,
        canInstall: !standalone && (canPrompt || ios),
        handleInstallClick,
        showIosGuide,
        setShowIosGuide,
    };
}
