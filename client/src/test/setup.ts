import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest runs with `globals: false`, so Testing Library cannot register its own
// automatic cleanup. Unmount between tests so queries see a fresh DOM.
afterEach(() => cleanup());
