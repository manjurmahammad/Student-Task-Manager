import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

const originalMatchMedia = typeof window !== 'undefined' ? window.matchMedia : undefined;

function resetDocumentTheme() {
  window.localStorage.clear();
  document.documentElement.classList.remove('dark');
  document.documentElement.style.colorScheme = '';
  if (typeof window !== 'undefined') {
    window.matchMedia = originalMatchMedia;
  }
}

beforeEach(resetDocumentTheme);

afterEach(() => {
  cleanup();
  resetDocumentTheme();
});
