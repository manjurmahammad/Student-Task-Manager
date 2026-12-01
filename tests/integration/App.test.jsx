import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App.jsx';
import DashboardStats from '../../src/components/DashboardStats.jsx';
import TaskList from '../../src/components/TaskList.jsx';
import { THEME_STORAGE_KEY } from '../../src/hooks/useTheme.js';
import { STORAGE_KEY } from '../../src/services/taskStorage.js';
import { getTodayLocalISO } from '../../src/utils/dateUtils.js';

function getLocalDateOffset(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return getTodayLocalISO(date);
}

describe('Student Task Manager Integration - User Story 1', () => {
  it('shows empty state on initial load with no stored tasks', () => {
    render(<App />);

    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
    expect(screen.getByText(/create your first task/i)).toBeInTheDocument();
  });

  it('rejects empty or whitespace-only titles with an inline validation error', async () => {
    const user = userEvent.setup();
    render(<App />);

    const titleInput = screen.getByLabelText(/title/i);
    await user.type(titleInput, '   ');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    expect(screen.getByText('Task title is required.')).toBeInTheDocument();
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });

  it('creates tasks, resets form, shows success banner, and persists across re-mounts', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    // Title-only task defaults priority to Medium
    await user.type(screen.getByLabelText(/title/i), 'Read Chapter 4');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/task created/i);
    expect(screen.getByText('Read Chapter 4')).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toHaveValue('');

    // Full task creation
    await user.type(screen.getByLabelText(/title/i), 'Submit History Essay');
    await user.type(screen.getByLabelText(/description/i), 'Include primary sources');
    await user.selectOptions(screen.getByLabelText(/^priority$/i), 'High');
    await user.type(screen.getByLabelText(/due date/i), '2026-12-10');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    expect(screen.getByText('Submit History Essay')).toBeInTheDocument();
    expect(screen.getByText('Include primary sources')).toBeInTheDocument();

    // Verify localStorage persistence across unmount/remount
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    expect(stored).toHaveLength(2);

    unmount();
    render(<App />);

    expect(screen.getByText('Read Chapter 4')).toBeInTheDocument();
    expect(screen.getByText('Submit History Essay')).toBeInTheDocument();
  });

  it('prevents duplicate task creation from rapid repeated form submissions', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/title/i), 'Rapid Click Assignment');
    const submitButton = screen.getByRole('button', { name: /add task/i });
    const form = submitButton.closest('form');

    // Fire two rapid consecutive submits before state/form reset settles
    fireEvent.submit(form);
    fireEvent.submit(form);

    const matchingTitles = screen.getAllByText('Rapid Click Assignment');
    expect(matchingTitles).toHaveLength(1);
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY))).toHaveLength(1);
  });

  it('displays an error FeedbackBanner when localStorage read or write fails', async () => {
    const getItemSpy = vi
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('Storage disabled');
      });

    const { unmount } = render(<App />);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to load saved tasks from browser storage.'
    );
    getItemSpy.mockRestore();
    unmount();

    const setItemSpy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText(/title/i), 'Storage Error Task');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to save tasks to browser storage.'
    );
    setItemSpy.mockRestore();
  });
});

describe('Student Task Manager Integration - User Story 2', () => {
  it('edits an existing task, rejects empty title edits, and supports cancel', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.type(screen.getByLabelText(/title/i), 'Draft Lab Report');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    const card = screen.getByText('Draft Lab Report').closest('article');
    await user.click(within(card).getByRole('button', { name: /^edit$/i }));

    const titleInput = screen.getByLabelText(/title/i);
    expect(titleInput).toHaveValue('Draft Lab Report');

    // Invalid empty edit should be rejected and preserve previous saved data
    await user.clear(titleInput);
    await user.type(titleInput, '   ');
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(screen.getByText('Task title is required.')).toBeInTheDocument();

    // Cancel edit restores create mode without altering saved task
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument();
    expect(screen.getByText('Draft Lab Report')).toBeInTheDocument();

    // Valid edit saves and persists across remount
    const updatedCard = screen.getByText('Draft Lab Report').closest('article');
    await user.click(within(updatedCard).getByRole('button', { name: /^edit$/i }));
    const editTitleInput = screen.getByLabelText(/title/i);
    await user.clear(editTitleInput);
    await user.type(editTitleInput, 'Final Lab Report');
    await user.selectOptions(screen.getByLabelText(/^priority$/i), 'High');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/task updated/i);
    expect(screen.getByText('Final Lab Report')).toBeInTheDocument();

    unmount();
    render(<App />);
    expect(screen.getByText('Final Lab Report')).toBeInTheDocument();
  });

  it('toggles a task between Pending and Completed with persistence', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.type(screen.getByLabelText(/title/i), 'Review Calculus Notes');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    const card = screen.getByText('Review Calculus Notes').closest('article');
    await user.click(within(card).getByRole('button', { name: /^complete$/i }));

    expect(within(card).getByText('Completed')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/completed/i);

    unmount();
    render(<App />);

    const persistedCard = screen.getByText('Review Calculus Notes').closest('article');
    expect(within(persistedCard).getByText('Completed')).toBeInTheDocument();

    await user.click(within(persistedCard).getByRole('button', { name: /^reopen$/i }));
    expect(within(persistedCard).getByText('Pending')).toBeInTheDocument();
  });

  it('deletes a task via inline two-step confirmation and handles rapid repeated delete clicks safely', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.type(screen.getByLabelText(/title/i), 'Keep This Task');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    await user.type(screen.getByLabelText(/title/i), 'Delete This Task');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    const targetCard = screen.getByText('Delete This Task').closest('article');

    // Rapid repeated clicks on initial Delete button reveal confirmation without deleting immediately
    const deleteButton = within(targetCard).getByRole('button', { name: /^delete$/i });
    fireEvent.click(deleteButton);
    fireEvent.click(deleteButton);

    expect(screen.getByText('Delete This Task')).toBeInTheDocument();
    await user.click(within(targetCard).getByRole('button', { name: /^cancel$/i }));
    expect(screen.getByText('Delete This Task')).toBeInTheDocument();

    // Confirm deletion with rapid double-click on Confirm does not throw or affect other tasks
    await user.click(within(targetCard).getByRole('button', { name: /^delete$/i }));
    const confirmButton = within(targetCard).getByRole('button', { name: /^confirm$/i });
    fireEvent.click(confirmButton);
    fireEvent.click(confirmButton);

    expect(screen.queryByText('Delete This Task')).not.toBeInTheDocument();
    expect(screen.getByText('Keep This Task')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/deleted/i);

    unmount();
    render(<App />);
    expect(screen.queryByText('Delete This Task')).not.toBeInTheDocument();
    expect(screen.getByText('Keep This Task')).toBeInTheDocument();
  });
});

describe('Student Task Manager Integration - User Story 3', () => {
  it('displays live DashboardStats and Overdue badges across create, edit, complete, and delete', async () => {
    const user = userEvent.setup();
    const yesterday = getLocalDateOffset(-1);
    const today = getLocalDateOffset(0);
    const tomorrow = getLocalDateOffset(1);

    render(<App />);

    expect(screen.getByTestId('stat-total')).toHaveTextContent('0');
    expect(screen.getByTestId('stat-pending')).toHaveTextContent('0');
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('0');
    expect(screen.getByTestId('stat-overdue')).toHaveTextContent('0');

    // Create an overdue pending task
    await user.type(screen.getByLabelText(/title/i), 'Past Due Homework');
    await user.type(screen.getByLabelText(/due date/i), yesterday);
    await user.click(screen.getByRole('button', { name: /add task/i }));

    // Create a task due today (not overdue)
    await user.type(screen.getByLabelText(/title/i), 'Due Today Quiz');
    await user.type(screen.getByLabelText(/due date/i), today);
    await user.click(screen.getByRole('button', { name: /add task/i }));

    expect(screen.getByTestId('stat-total')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-pending')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('0');
    expect(screen.getByTestId('stat-overdue')).toHaveTextContent('1');

    const overdueCard = screen.getByText('Past Due Homework').closest('article');
    expect(within(overdueCard).getByText('Overdue')).toBeInTheDocument();

    const todayCard = screen.getByText('Due Today Quiz').closest('article');
    expect(within(todayCard).queryByText('Overdue')).not.toBeInTheDocument();

    // Completing the overdue task clears its Overdue badge and decrements Overdue count
    await user.click(within(overdueCard).getByRole('button', { name: /^complete$/i }));
    expect(within(overdueCard).queryByText('Overdue')).not.toBeInTheDocument();
    expect(screen.getByTestId('stat-pending')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-overdue')).toHaveTextContent('0');

    // Reopen, then edit its due date to tomorrow -> no longer overdue
    await user.click(within(overdueCard).getByRole('button', { name: /^reopen$/i }));
    expect(screen.getByTestId('stat-overdue')).toHaveTextContent('1');

    await user.click(within(overdueCard).getByRole('button', { name: /^edit$/i }));
    const dueDateInput = screen.getByLabelText(/due date/i);
    await user.clear(dueDateInput);
    await user.type(dueDateInput, tomorrow);
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(screen.getByTestId('stat-overdue')).toHaveTextContent('0');

    // Delete a task updates Total & Pending counts immediately
    const deleteCard = screen.getByText('Due Today Quiz').closest('article');
    await user.click(within(deleteCard).getByRole('button', { name: /^delete$/i }));
    await user.click(within(deleteCard).getByRole('button', { name: /^confirm$/i }));

    expect(screen.getByTestId('stat-total')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-pending')).toHaveTextContent('1');
  });
});

describe('Student Task Manager Integration - User Story 4', () => {
  it('filters by status, priority, title search, shows empty-match message, and clears filters', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Create 3 tasks across priorities & statuses
    await user.type(screen.getByLabelText(/title/i), 'Biology Essay');
    await user.selectOptions(screen.getByLabelText(/^priority$/i), 'High');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    await user.type(screen.getByLabelText(/title/i), 'Calculus Homework');
    await user.selectOptions(screen.getByLabelText(/^priority$/i), 'Low');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    await user.type(screen.getByLabelText(/title/i), 'Biology Lab');
    await user.selectOptions(screen.getByLabelText(/^priority$/i), 'Medium');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    // Mark Biology Lab as Completed
    const labCard = screen.getByText('Biology Lab').closest('article');
    await user.click(within(labCard).getByRole('button', { name: /^complete$/i }));

    const filterGroup = screen.getByRole('group', { name: /filter by status/i });

    // Status filter: Completed
    await user.click(within(filterGroup).getByRole('button', { name: 'Completed' }));
    expect(screen.getByText('Biology Lab')).toBeInTheDocument();
    expect(screen.queryByText('Biology Essay')).not.toBeInTheDocument();
    expect(screen.queryByText('Calculus Homework')).not.toBeInTheDocument();

    // Switch back to Pending + Priority High + Title search
    await user.click(within(filterGroup).getByRole('button', { name: 'Pending' }));
    await user.selectOptions(screen.getByLabelText(/filter by priority/i), 'High');
    await user.type(screen.getByLabelText(/search tasks/i), 'biology');

    expect(screen.getByText('Biology Essay')).toBeInTheDocument();
    expect(screen.queryByText('Calculus Homework')).not.toBeInTheDocument();
    expect(screen.queryByText('Biology Lab')).not.toBeInTheDocument();

    // Unmatched search shows empty-filter message without losing stored tasks
    await user.type(screen.getByLabelText(/search tasks/i), 'xyz');
    expect(screen.getByText(/no tasks match your filters/i)).toBeInTheDocument();

    // Clear Filters restores all tasks
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(screen.getByText('Biology Essay')).toBeInTheDocument();
    expect(screen.getByText('Calculus Homework')).toBeInTheDocument();
    expect(screen.getByText('Biology Lab')).toBeInTheDocument();
  });
});

describe('Student Task Manager Integration - User Story 5', () => {
  it('applies responsive layout classes, accessible labels/roles, and wraps long task text cleanly', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Responsive root & dashboard grid classes
    expect(container.firstChild).toHaveClass('overflow-x-hidden');
    const summarySection = screen.getByRole('region', { name: /dashboard summary/i });
    expect(summarySection).toHaveClass('grid-cols-2', 'lg:grid-cols-4');

    // Accessible form controls
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^priority$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/due date/i)).toBeInTheDocument();

    // Long unbroken title and description should render with break-words wrapping classes
    const longTitle = 'SuperLongUnbrokenAssignmentTitleForResponsiveWrappingCheck1234567890';
    const longDescription = 'VeryLongDetailedCourseDescriptionWithoutSpacesToVerifyCleanCardWrappingAcrossViewports';

    await user.type(screen.getByLabelText(/title/i), longTitle);
    await user.type(screen.getByLabelText(/description/i), longDescription);
    await user.click(screen.getByRole('button', { name: /add task/i }));

    const titleHeading = screen.getByRole('heading', { name: longTitle });
    const descriptionParagraph = screen.getByText(longDescription);
    expect(titleHeading).toHaveClass('break-words');
    expect(descriptionParagraph).toHaveClass('break-words');

    // Task list uses responsive mobile-first single column -> md 2-column grid
    const listSection = screen.getByRole('region', { name: /task list/i });
    expect(listSection).toHaveClass('grid-cols-1', 'md:grid-cols-2');
  });
});

describe('Student Task Manager Integration - Theme Switching & System Sync', () => {
  function createMatchMediaMock(initialDark = false) {
    let matchesDark = initialDark;
    const listeners = new Set();

    window.matchMedia = vi.fn().mockImplementation((query) => ({
      get matches() {
        return query === '(prefers-color-scheme: dark)' ? matchesDark : false;
      },
      media: query,
      onchange: null,
      addListener: vi.fn((cb) => listeners.add(cb)),
      removeListener: vi.fn((cb) => listeners.delete(cb)),
      addEventListener: vi.fn((event, cb) => {
        if (event === 'change') {
          listeners.add(cb);
        }
      }),
      removeEventListener: vi.fn((event, cb) => {
        if (event === 'change') {
          listeners.delete(cb);
        }
      }),
      dispatchEvent: vi.fn(),
    }));

    return {
      setDark(nextDark) {
        matchesDark = nextDark;
        const event = { matches: nextDark, media: '(prefers-color-scheme: dark)' };
        listeners.forEach((cb) => cb(event));
      },
    };
  }

  it('switches among Light, Dark, and System modes and persists preference across remounts', async () => {
    const user = userEvent.setup();
    createMatchMediaMock(false);

    const { unmount } = render(<App />);

    const themeGroup = screen.getByRole('group', { name: /theme preference/i });
    const lightBtn = within(themeGroup).getByRole('button', { name: /light/i });
    const darkBtn = within(themeGroup).getByRole('button', { name: /dark/i });
    const systemBtn = within(themeGroup).getByRole('button', { name: /system/i });

    // Defaults to System (light OS)
    expect(systemBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).not.toHaveClass('dark');

    // Switch to Dark Mode
    await user.click(darkBtn);
    expect(darkBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    // Persists Dark across remount
    unmount();
    render(<App />);
    expect(document.documentElement).toHaveClass('dark');
    expect(
      within(screen.getByRole('group', { name: /theme preference/i })).getByRole('button', {
        name: /dark/i,
      })
    ).toHaveAttribute('aria-pressed', 'true');

    // Switch to Light Mode and verify persistence
    await user.click(
      within(screen.getByRole('group', { name: /theme preference/i })).getByRole('button', {
        name: /light/i,
      })
    );
    expect(document.documentElement).not.toHaveClass('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    // Switch back to System Mode
    await user.click(
      within(screen.getByRole('group', { name: /theme preference/i })).getByRole('button', {
        name: /system/i,
      })
    );
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
  });

  it('tracks live OS preference changes in System mode and ignores them when overridden', async () => {
    const user = userEvent.setup();
    const osTheme = createMatchMediaMock(true);

    render(<App />);

    // Defaults to System matching OS dark preference
    expect(document.documentElement).toHaveClass('dark');
    const themeGroup = screen.getByRole('group', { name: /theme preference/i });
    expect(within(themeGroup).getByRole('button', { name: /system/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Live OS switch to light updates app immediately while in System mode
    act(() => {
      osTheme.setDark(false);
    });
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');

    // Live OS switch back to dark updates app immediately while in System mode
    act(() => {
      osTheme.setDark(true);
    });
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');

    // Explicit Light override ignores OS dark preference
    await user.click(within(themeGroup).getByRole('button', { name: /light/i }));
    expect(document.documentElement).not.toHaveClass('dark');
    act(() => {
      osTheme.setDark(true);
    });
    expect(document.documentElement).not.toHaveClass('dark');

    // Explicit Dark override ignores OS light preference, then switching to System syncs to OS Light immediately
    await user.click(within(themeGroup).getByRole('button', { name: /dark/i }));
    expect(document.documentElement).toHaveClass('dark');
    act(() => {
      osTheme.setDark(false);
    });
    expect(document.documentElement).toHaveClass('dark');

    await user.click(within(themeGroup).getByRole('button', { name: /system/i }));
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });
});

describe('Student Task Manager Integration - Redesigned SaaS Layout, States & Accessibility', () => {
  function hexToLuminance(hex) {
    const clean = hex.replace('#', '');
    const values = [0, 2, 4].map((idx) => {
      const channel = parseInt(clean.slice(idx, idx + 2), 16) / 255;
      return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
  }

  function contrastRatio(hexA, hexB) {
    const lumA = hexToLuminance(hexA);
    const lumB = hexToLuminance(hexB);
    const lighter = Math.max(lumA, lumB);
    const darker = Math.min(lumA, lumB);
    return (lighter + 0.05) / (darker + 0.05);
  }

  it('uses a responsive two-column desktop workspace and preserves component instances across theme switches', async () => {
    const user = userEvent.setup();
    render(<App />);

    const workspace = screen.getByTestId('dashboard-workspace');
    expect(workspace).toHaveClass('grid-cols-1', 'lg:grid-cols-12');

    const formHeading = screen.getByRole('heading', { name: /add new task/i });
    const formAside = formHeading.closest('aside');
    expect(formAside).toHaveClass('lg:col-span-4', 'lg:sticky');

    // Switching themes updates document class without remounting/duplicating components
    const themeGroup = screen.getByRole('group', { name: /theme preference/i });
    await user.click(within(themeGroup).getByRole('button', { name: /dark/i }));
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByRole('heading', { name: /add new task/i })).toBe(formHeading);
  });

  it('renders reusable LoadingSkeleton components for stats and tasks in Light and Dark modes', () => {
    document.documentElement.classList.add('dark');
    const { rerender } = render(
      <>
        <DashboardStats stats={{}} isLoading />
        <TaskList tasks={[]} isLoading />
      </>
    );

    const loadingRegions = screen.getAllByRole('status');
    expect(loadingRegions).toHaveLength(2);
    expect(loadingRegions[0]).toHaveAttribute('aria-busy', 'true');
    expect(loadingRegions[1]).toHaveAttribute('aria-busy', 'true');

    document.documentElement.classList.remove('dark');
    rerender(
      <>
        <DashboardStats stats={{}} isLoading={false} />
        <TaskList tasks={[]} totalTaskCount={0} isLoading={false} />
      </>
    );

    expect(screen.getByTestId('stat-total')).toHaveTextContent('0');
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });

  it('preserves full task CRUD, overdue stats, filtering, and search while Dark Mode is active', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    render(<App />);

    expect(document.documentElement).toHaveClass('dark');

    // Create overdue and normal tasks in Dark Mode
    await user.type(screen.getByLabelText(/title/i), 'Dark Mode Essay');
    await user.selectOptions(screen.getByLabelText(/^priority$/i), 'High');
    await user.type(screen.getByLabelText(/due date/i), getLocalDateOffset(-2));
    await user.click(screen.getByRole('button', { name: /add task/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/task created/i);
    expect(screen.getByTestId('stat-total')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-overdue')).toHaveTextContent('1');

    // Filter & search in Dark Mode
    await user.type(screen.getByLabelText(/search tasks/i), 'Essay');
    const card = screen.getByText('Dark Mode Essay').closest('article');
    expect(within(card).getByText('Overdue')).toBeInTheDocument();

    // Complete & delete in Dark Mode
    await user.click(within(card).getByRole('button', { name: /^complete$/i }));
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-overdue')).toHaveTextContent('0');

    await user.click(within(card).getByRole('button', { name: /^delete$/i }));
    await user.click(within(card).getByRole('button', { name: /^confirm$/i }));
    expect(screen.getByTestId('stat-total')).toHaveTextContent('0');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('exposes semantic landmarks, keyboard-accessible theme buttons, and WCAG AA contrast tokens', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('complementary')).toBeInTheDocument();

    const themeGroup = screen.getByRole('group', { name: /theme preference/i });
    const buttons = within(themeGroup).getAllByRole('button');
    expect(buttons).toHaveLength(3);
    buttons.forEach((btn) => {
      expect(btn).toHaveClass('focus-visible:ring-2');
      expect(btn).toHaveAttribute('aria-pressed');
    });

    // Keyboard activation on Dark Mode button
    buttons[1].focus();
    expect(buttons[1]).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveClass('dark');

    // Verify Light and Dark CSS token hex pairs meet WCAG AA contrast (>= 4.5:1)
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
    const extractVar = (block, name) => {
      const match = block.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
      return match ? match[1] : null;
    };
    const lightBlock = css.split('.dark {')[0];
    const darkBlock = css.split('.dark {')[1];

    expect(
      contrastRatio(
        extractVar(lightBlock, '--color-text-primary'),
        extractVar(lightBlock, '--color-surface')
      )
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(
        extractVar(lightBlock, '--color-text-secondary'),
        extractVar(lightBlock, '--color-bg-subtle')
      )
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(
        extractVar(darkBlock, '--color-text-primary'),
        extractVar(darkBlock, '--color-surface')
      )
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(
        extractVar(darkBlock, '--color-text-muted'),
        extractVar(darkBlock, '--color-surface')
      )
    ).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#ffffff', extractVar(darkBlock, '--color-accent'))).toBeGreaterThanOrEqual(
      4.5
    );
  });

  it('displays remaining days countdown on tasks and shows warnings when any task is overdue', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Task due in 3 days shows remaining days badge and no overdue warning
    await user.type(screen.getByLabelText(/title/i), 'Upcoming Project');
    await user.type(screen.getByLabelText(/due date/i), getLocalDateOffset(3));
    await user.click(screen.getByRole('button', { name: /add task/i }));

    const upcomingCard = screen.getByText('Upcoming Project').closest('article');
    expect(within(upcomingCard).getByText('3 days remaining')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /overdue task warning/i })).not.toBeInTheDocument();

    // Task due 2 days ago shows card warning + dashboard overdue warning banner
    await user.type(screen.getByLabelText(/title/i), 'Late Assignment');
    await user.type(screen.getByLabelText(/due date/i), getLocalDateOffset(-2));
    await user.click(screen.getByRole('button', { name: /add task/i }));

    const lateCard = screen.getByText('Late Assignment').closest('article');
    expect(within(lateCard).getByText('Overdue by 2 days')).toBeInTheDocument();
    expect(
      within(lateCard).getByText(/warning: overdue by 2 days/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /overdue task warning/i })).toHaveTextContent(
      /warning: you have 1 overdue task/i
    );

    // Completing the overdue task clears both the card warning and dashboard warning
    await user.click(within(lateCard).getByRole('button', { name: /^complete$/i }));
    expect(within(lateCard).queryByText(/warning: overdue/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /overdue task warning/i })).not.toBeInTheDocument();
  });
});
