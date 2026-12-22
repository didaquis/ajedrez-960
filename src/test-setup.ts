import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);

// jsdom no tiene `matchMedia` ni animaciones: los tests unitarios se ejecutan
// como si el sistema pidiera movimiento reducido.
window.matchMedia = (query) =>
  Object.assign(new EventTarget(), {
    media: query,
    matches: query === '(prefers-reduced-motion: reduce)',
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
  }) as MediaQueryList;
