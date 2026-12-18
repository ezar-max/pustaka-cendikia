import { createInertiaApp, router, type ResolvedComponent } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = 'E-Library SMKN 1 Gunung Putri';
const pages = import.meta.glob<{ default: ResolvedComponent }>('./Pages/**/*.tsx');

router.on('navigate', () => {
    const app = document.getElementById('app');

    if (!app || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    app.classList.remove('inertia-page-enter');
    window.requestAnimationFrame(() => {
        app.classList.add('inertia-page-enter');
        const handleAnimationEnd = (event: AnimationEvent): void => {
            if (event.target !== app || event.animationName !== 'inertia-page-enter') {
                return;
            }

            app.classList.remove('inertia-page-enter');
            app.removeEventListener('animationend', handleAnimationEnd);
        };

        app.addEventListener('animationend', handleAnimationEnd);
    });
});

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
