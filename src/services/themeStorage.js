export const THEME_STORAGE_KEY = 'student_task_manager_theme_v1';
export const VALID_THEME_PREFERENCES = ['light', 'dark', 'system'];
export const DEFAULT_THEME_PREFERENCE = 'system';

const SAVE_THEME_ERROR = 'Unable to save theme preference to browser storage.';

/**
 * Load the persisted theme preference ('light' | 'dark' | 'system'),
 * safely falling back to 'system' when absent, invalid, or storage is unavailable.
 *
 * @returns {'light' | 'dark' | 'system'}
 */
export function loadThemePreference() {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    const stored = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
    if (VALID_THEME_PREFERENCES.includes(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage read errors and fall back to system default.
  }

  return DEFAULT_THEME_PREFERENCE;
}

/**
 * Persist the selected theme preference separately from task data.
 *
 * @param {'light' | 'dark' | 'system'} preference
 * @returns {{ ok: boolean, error: string | null }}
 */
export function saveThemePreference(preference) {
  if (!VALID_THEME_PREFERENCES.includes(preference)) {
    return { ok: false, error: 'Invalid theme preference.' };
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: SAVE_THEME_ERROR };
  }
}
