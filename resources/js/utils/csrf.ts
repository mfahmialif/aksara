export function getCsrfToken(): string {
    if (typeof document === 'undefined') return '';
    const xsrfCookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='))
        ?.split('=')[1];
    if (xsrfCookie) {
        try {
            return decodeURIComponent(xsrfCookie);
        } catch {
            return xsrfCookie;
        }
    }
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
}

/**
 * Returns the freshest CSRF header for fetch() requests.
 * Prefers the XSRF-TOKEN cookie (kept fresh by Laravel/Inertia across SPA navigations)
 * over the static <meta name="csrf-token"> tag so stale-token 419 errors are avoided.
 */
export function getCsrfHeaders(): Record<string, string> {
    if (typeof document === 'undefined') return {};
    const xsrfCookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='))
        ?.split('=')[1];
    if (xsrfCookie) {
        try {
            return { 'X-XSRF-TOKEN': decodeURIComponent(xsrfCookie) };
        } catch {
            return { 'X-XSRF-TOKEN': xsrfCookie };
        }
    }
    const metaToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    return metaToken ? { 'X-CSRF-TOKEN': metaToken } : {};
}
