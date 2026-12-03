import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import './echo';

const appName = import.meta.env.VITE_APP_NAME || 'Pustaka Cendikia';
const pages = import.meta.glob<{ default: ResolvedComponent }>('./Pages/**/*.tsx');

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent<{ default: ResolvedComponent }>(`./Pages/${name}.tsx`, pages).then(
            (page) => page.default,
        ),
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});
