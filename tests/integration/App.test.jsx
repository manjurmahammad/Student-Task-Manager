import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App.jsx';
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
