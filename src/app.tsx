import './css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

interface PageModule {
  default: ComponentType<Record<string, unknown>>;
}

const pages = import.meta.glob<PageModule>(
  ['./pages/**/*.tsx', '!./pages/**/__tests__/**', '!./pages/**/*.test.tsx'],
  { eager: true },
);

void createInertiaApp({
  resolve: (name) => {
    const page = pages[`./pages/${name}.tsx`];
    if (!page) {
      throw new Error(`Inertia page not found: ${name}`);
    }
    return page;
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
