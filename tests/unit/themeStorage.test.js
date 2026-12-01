import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY as TASK_STORAGE_KEY } from '../../src/services/taskStorage.js';
import {
  DEFAULT_THEME_PREFERENCE,
  THEME_STORAGE_KEY,
  loadThemePreference,
  saveThemePreference,
} from '../../src/services/themeStorage.js';

describe('themeStorage service', () => {
  it('defaults to system when no theme preference is stored', () => {
    expect(loadThemePreference()).toBe(DEFAULT_THEME_PREFERENCE);
    expect(loadThemePreference()).toBe('system');
  });

  it('saves and loads light, dark, and system preferences independently of tasks', () => {
    const sampleTasks = [{ id: 't1', title: 'Keep intact', status: 'Pending' }];
    window.localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(sampleTasks));

    for (const mode of ['light', 'dark', 'system']) {
      expect(saveThemePreference(mode)).toEqual({ ok: true, error: null });
      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe(mode);
      expect(loadThemePreference()).toBe(mode);
    }

    expect(JSON.parse(window.localStorage.getItem(TASK_STORAGE_KEY))).toEqual(sampleTasks);
  });

  it('falls back to system for invalid stored values and rejects invalid saves', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'high-contrast');
    expect(loadThemePreference()).toBe('system');

    expect(saveThemePreference('sepia')).toEqual({
      ok: false,
      error: 'Invalid theme preference.',
    });
  });

  it('handles localStorage read and write exceptions safely', () => {
    const getSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    expect(loadThemePreference()).toBe('system');
    getSpy.mockRestore();

    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(saveThemePreference('dark')).toEqual({
      ok: false,
      error: 'Unable to save theme preference to browser storage.',
    });
    setSpy.mockRestore();
  });

  it('index.html pre-paint script resolves light, dark, system, and invalid values before mount', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/i);
    expect(scriptMatch).not.toBeNull();
    const runPrePaintScript = new Function(scriptMatch[1]);

    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
    }));

    // Stored 'light' overrides dark OS preference
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    runPrePaintScript();
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');

    // Stored 'dark' sets dark class immediately
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    runPrePaintScript();
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');

    // Stored 'system' or invalid value follows OS preference (Dark OS -> dark)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'system');
    runPrePaintScript();
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');

    window.localStorage.setItem(THEME_STORAGE_KEY, 'corrupted');
    runPrePaintScript();
    expect(document.documentElement).toHaveClass('dark');

    // Stored 'system' or missing value follows OS preference (Light OS -> light)
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: false,
      media: '(prefers-color-scheme: dark)',
    }));
    window.localStorage.setItem(THEME_STORAGE_KEY, 'system');
    runPrePaintScript();
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');

    window.localStorage.removeItem(THEME_STORAGE_KEY);
    runPrePaintScript();
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });
});
