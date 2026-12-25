import type React from 'react';
import { router } from '@inertiajs/react';
import { isStandalonePwa } from './pwa';

const STACK_STORAGE_KEY = 'aksara_pwa_nav_stack';
const TOP_LEVEL_NON_HOME_PREFIXES = ['/notifications', '/settings'];

let navInitialized = false;
let currentStack: string[] = [];

export function cleanPathname(urlOrPath: string): string {
    if (!urlOrPath) return '/';
    try {
        if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
            return new URL(urlOrPath).pathname || '/';
        }
    } catch {
        // fallback below
    }
    const path = urlOrPath.split('?')[0].split('#')[0];
    return path || '/';
}

export function isDashboardPath(urlOrPath: string): boolean {
    return cleanPathname(urlOrPath) === '/app';
}

export function isTopLevelNonHomePath(urlOrPath: string): boolean {
    const path = cleanPathname(urlOrPath);
    return TOP_LEVEL_NON_HOME_PREFIXES.some(
        (prefix) => path === prefix || path.startsWith(`${prefix}/`)
    );
}

function loadStack(): string[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = sessionStorage.getItem(STACK_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed.map((item) => String(item));
            }
        }
    } catch {
        // ignore storage errors
    }
    return [cleanPathname(window.location.pathname)];
}

function saveStack(nextStack: string[]): void {
    currentStack = nextStack;
    if (typeof window === 'undefined') return;
    try {
        sessionStorage.setItem(STACK_STORAGE_KEY, JSON.stringify(nextStack));
    } catch {
        // ignore
    }
}

export function initPwaBackNavigation(): void {
    if (typeof window === 'undefined' || navInitialized) return;
    navInitialized = true;

    currentStack = loadStack();

    let previousPath = cleanPathname(window.location.pathname);

    router.on('navigate', (event) => {
        const nextPath = cleanPathname(event.detail.page.url);
        if (!isStandalonePwa()) {
            previousPath = nextPath;
            return;
        }

        if (nextPath === '/app') {
            // Returning to Dashboard trims stack back to root if /app is already root
            if (currentStack[0] === '/app') {
                saveStack(['/app']);
            } else {
                saveStack([nextPath]);
            }
        } else {
            const last = currentStack[currentStack.length - 1];
            if (last !== nextPath) {
                if (isTopLevelNonHomePath(nextPath) && isTopLevelNonHomePath(last || '')) {
                    // Tab-to-tab replacement keeps depth at 1 above Dashboard
                    const replaced = [...currentStack.slice(0, -1), nextPath];
                    saveStack(replaced);
                } else {
                    saveStack([...currentStack, nextPath]);
                }
            }
        }

        previousPath = nextPath;
    });

    window.addEventListener('popstate', () => {
        if (!isStandalonePwa()) return;

        const landedPath = cleanPathname(window.location.pathname);

        // If user hit mobile Back while on a non-child top-level menu (/notifications, /settings/*),
        // route directly back to Dashboard (/app) instead of bouncing through child pages.
        if (isTopLevelNonHomePath(previousPath) && landedPath !== '/app') {
            const dashboardIdx = currentStack.indexOf('/app');
            if (dashboardIdx >= 0) {
                const stepsToDashboard = Math.max(1, currentStack.length - 2 - dashboardIdx);
                if (stepsToDashboard > 0 && landedPath !== '/app') {
                    saveStack(['/app']);
                    window.history.go(-stepsToDashboard);
                    return;
                }
            }
            saveStack(['/app']);
            router.visit('/app', { replace: true });
            return;
        }

        // Keep tracked stack aligned with browser pop
        const idx = currentStack.lastIndexOf(landedPath);
        if (idx >= 0) {
            saveStack(currentStack.slice(0, idx + 1));
        } else {
            saveStack([landedPath]);
        }
        previousPath = landedPath;
    });
}

/**
 * Handles top-level tab clicks cleanly in PWA standalone mode:
 * - Dashboard tab returns cleanly to root `/app` (using history.back/go so Back from Dashboard closes the PWA).
 * - Top-level non-home tabs replace each other instead of growing the history stack.
 * Returns true if navigation was handled, false for standard Link behavior.
 */
export function handlePwaTabNavigation(
    e: React.MouseEvent,
    targetHref: string,
    onBeforeNavigate?: () => void
): boolean {
    if (typeof window === 'undefined' || !isStandalonePwa()) {
        return false;
    }

    // Allow modified clicks (new tab, etc.)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return false;
    }

    const currentPath = cleanPathname(window.location.pathname);
    const targetPath = cleanPathname(targetHref);

    if (currentPath === targetPath) {
        e.preventDefault();
        onBeforeNavigate?.();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
    }

    e.preventDefault();
    onBeforeNavigate?.();

    const stack = currentStack.length > 0 ? currentStack : loadStack();

    if (targetPath === '/app') {
        const rootIdx = stack.indexOf('/app');
        if (rootIdx === 0 && stack.length > 1) {
            const stepsBack = stack.length - 1;
            saveStack(['/app']);
            window.history.go(-stepsBack);
            return true;
        }
        saveStack(['/app']);
        router.visit('/app', { replace: true });
        return true;
    }

    if (isTopLevelNonHomePath(targetPath)) {
        if (isTopLevelNonHomePath(currentPath)) {
            const updated = stack.length > 0 ? [...stack.slice(0, -1), targetPath] : ['/app', targetPath];
            saveStack(updated);
            router.visit(targetHref, { replace: true });
            return true;
        }

        saveStack([...stack, targetPath]);
        router.visit(targetHref);
        return true;
    }

    return false;
}
