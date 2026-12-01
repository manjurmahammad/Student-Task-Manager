import { useCallback, useEffect, useState } from 'react';
import {
  THEME_STORAGE_KEY,
  VALID_THEME_PREFERENCES,
  loadThemePreference,
  saveThemePreference,
} from '../services/themeStorage.js';

export { THEME_STORAGE_KEY };

const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';

/**
 * Read current OS dark-mode preference safely via window.matchMedia.
 *
 * @returns {boolean}
 */
function getSystemPrefersDark() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia(DARK_MEDIA_QUERY).matches);
}

/**
 * Resolve effective theme ('light' | 'dark') from user preference and OS setting.
 *
 * @param {'light' | 'dark' | 'system'} themePreference
 * @param {boolean} systemPrefersDark
 * @returns {'light' | 'dark'}
 */
export function resolveTheme(themePreference, systemPrefersDark) {
  if (themePreference === 'light' || themePreference === 'dark') {
    return themePreference;
  }
  return systemPrefersDark ? 'dark' : 'light';
}

/**
 * Synchronize resolved theme class and CSS color-scheme on document root.
 *
 * @param {'light' | 'dark'} resolvedTheme
 */
function applyThemeToDocument(resolvedTheme) {
  if (typeof document === 'undefined') {
    return;
  }
  const isDark = resolvedTheme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.style.colorScheme = resolvedTheme;
}

/**
 * Manages Light, Dark, and System theme preference, live OS sync, and localStorage persistence.
 */
export function useTheme() {
  const [themePreference, setThemePreferenceState] = useState(loadThemePreference);
  const [systemPrefersDark, setSystemPrefersDark] = useState(getSystemPrefersDark);

  const resolvedTheme = resolveTheme(themePreference, systemPrefersDark);
  const isDark = resolvedTheme === 'dark';

  useEffect(() => {
    applyThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (themePreference !== 'system' || typeof window === 'undefined') {
      return undefined;
    }

    const syncFromOs = () => {
      setSystemPrefersDark(getSystemPrefersDark());
    };

    syncFromOs();

    const mediaQuery =
      typeof window.matchMedia === 'function' ? window.matchMedia(DARK_MEDIA_QUERY) : null;

    const handleChange = (event) => {
      const nextMatches =
        event && typeof event.matches === 'boolean' ? event.matches : getSystemPrefersDark();
      setSystemPrefersDark(nextMatches);
    };

    if (mediaQuery && typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
    } else if (mediaQuery && typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleChange);
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncFromOs();
      }
    };

    window.addEventListener('focus', syncFromOs);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (mediaQuery && typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleChange);
      } else if (mediaQuery && typeof mediaQuery.removeListener === 'function') {
        mediaQuery.removeListener(handleChange);
      }
      window.removeEventListener('focus', syncFromOs);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [themePreference]);

  const setThemePreference = useCallback((nextPreference) => {
    if (!VALID_THEME_PREFERENCES.includes(nextPreference)) {
      return;
    }

    const latestSystemDark = getSystemPrefersDark();
    setSystemPrefersDark(latestSystemDark);
    setThemePreferenceState(nextPreference);
    saveThemePreference(nextPreference);
    applyThemeToDocument(resolveTheme(nextPreference, latestSystemDark));
  }, []);

  return {
    themePreference,
    resolvedTheme,
    isDark,
    setThemePreference,
  };
}
