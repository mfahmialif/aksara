import './bootstrap';
import '../css/app.css';

import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { initPwa } from './utils/pwa';
import { initPwaBackNavigation } from './utils/pwaNavigation';

const appName = import.meta.env.VITE_APP_NAME || 'Aksara';

initPwa();
initPwaBackNavigation();

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            [`./Pages/${name}.tsx`, `./Pages/${name}/index.tsx`, `./Pages/${name}/Index.tsx`],
            import.meta.glob('./Pages/**/*.tsx')
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(<App {...props} />);
    },
    progress: {
        color: '#171717',
        showSpinner: false,
    },
});
