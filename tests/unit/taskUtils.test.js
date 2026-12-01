import { describe, expect, it } from 'vitest';
import {
  getDaysRemaining,
  getDueCountdownInfo,
  getTodayLocalISO,
  isTaskOverdue,
} from '../../src/utils/dateUtils.js';
import { computeDashboardStats, filterTasks } from '../../src/utils/taskUtils.js';

describe('dateUtils & computeDashboardStats', () => {
  it('formats local calendar date without UTC shift', () => {
    const localLateNight = new Date(2026, 10, 30, 23, 55, 0);
    expect(getTodayLocalISO(localLateNight)).toBe('2026-11-30');
  });

  it('classifies overdue status accurately across calendar-date boundaries', () => {
    const today = '2026-11-30';

    expect(isTaskOverdue({ status: 'Pending', dueDate: '2026-11-29' }, today)).toBe(true);
    expect(isTaskOverdue({ status: 'Pending', dueDate: '2026-11-30' }, today)).toBe(false);
    expect(isTaskOverdue({ status: 'Pending', dueDate: '2026-12-01' }, today)).toBe(false);
    expect(isTaskOverdue({ status: 'Pending', dueDate: '' }, today)).toBe(false);
    expect(isTaskOverdue({ status: 'Completed', dueDate: '2026-11-20' }, today)).toBe(false);
  });

  it('calculates remaining days and overdue warnings accurately across dates and statuses', () => {
    const today = '2026-11-30';

    expect(getDaysRemaining('2026-12-03', today)).toBe(3);
    expect(getDaysRemaining('2026-11-30', today)).toBe(0);
    expect(getDaysRemaining('2026-11-28', today)).toBe(-2);
    expect(getDaysRemaining('', today)).toBeNull();

    expect(getDueCountdownInfo({ status: 'Pending', dueDate: '2026-12-03' }, today)).toEqual({
      daysRemaining: 3,
      label: '3 days remaining',
      tone: 'info',
      isOverdue: false,
      warningMessage: null,
    });

    expect(getDueCountdownInfo({ status: 'Pending', dueDate: '2026-12-01' }, today)).toEqual({
      daysRemaining: 1,
      label: '1 day remaining',
      tone: 'warning',
      isOverdue: false,
      warningMessage: null,
    });

    expect(getDueCountdownInfo({ status: 'Pending', dueDate: '2026-11-30' }, today)).toEqual({
      daysRemaining: 0,
      label: 'Due today (0 days remaining)',
      tone: 'warning',
      isOverdue: false,
      warningMessage: null,
    });

    expect(getDueCountdownInfo({ status: 'Pending', dueDate: '2026-11-28' }, today)).toEqual({
      daysRemaining: -2,
      label: 'Overdue by 2 days',
      tone: 'danger',
      isOverdue: true,
      warningMessage: 'Warning: Overdue by 2 days. Please complete or reschedule this task.',
    });

    expect(getDueCountdownInfo({ status: 'Completed', dueDate: '2026-11-28' }, today)).toBeNull();
  });

  it('computes accurate dashboard summary counts for zero and mixed tasks', () => {
    expect(computeDashboardStats([], '2026-11-30')).toEqual({
      total: 0,
      pending: 0,
      completed: 0,
      overdue: 0,
    });

    const tasks = [
      { id: '1', status: 'Pending', dueDate: '2026-11-28' },
      { id: '2', status: 'Pending', dueDate: '2026-11-30' },
      { id: '3', status: 'Pending', dueDate: '' },
      { id: '4', status: 'Completed', dueDate: '2026-11-25' },
      { id: '5', status: 'Completed', dueDate: '2026-12-05' },
    ];

    expect(computeDashboardStats(tasks, '2026-11-30')).toEqual({
      total: 5,
      pending: 3,
      completed: 2,
      overdue: 1,
    });
  });
});

describe('filterTasks', () => {
  const sampleTasks = [
    { id: '1', title: 'Biology Lab Report', priority: 'High', status: 'Pending' },
    { id: '2', title: 'Calculus Problem Set', priority: 'Medium', status: 'Completed' },
    { id: '3', title: 'Biology Reading Notes', priority: 'Low', status: 'Pending' },
    { id: '4', title: 'History Essay Draft', priority: 'High', status: 'Completed' },
  ];

  it('filters by status, priority, and case-insensitive title search using logical AND', () => {
    expect(filterTasks(sampleTasks, { status: 'All', priority: 'All', searchQuery: '' })).toHaveLength(4);

    expect(
      filterTasks(sampleTasks, { status: 'Pending', priority: 'All', searchQuery: '' }).map(
        (t) => t.id
      )
    ).toEqual(['1', '3']);

    expect(
      filterTasks(sampleTasks, { status: 'All', priority: 'High', searchQuery: '' }).map(
        (t) => t.id
      )
    ).toEqual(['1', '4']);

    expect(
      filterTasks(sampleTasks, { status: 'Pending', priority: 'High', searchQuery: 'biology' }).map(
        (t) => t.id
      )
    ).toEqual(['1']);

    expect(
      filterTasks(sampleTasks, { status: 'Completed', priority: 'Low', searchQuery: 'biology' })
    ).toEqual([]);
  });

  it('accurately filters and searches across 200 sample tasks within sub-second performance bounds', () => {
    const priorities = ['Low', 'Medium', 'High'];
    const subjects = ['Biology', 'Calculus', 'Chemistry', 'History'];
    const largeTaskList = Array.from({ length: 200 }, (_, index) => ({
      id: `task-${index + 1}`,
      title: `${subjects[index % subjects.length]} Assignment #${index + 1}`,
      priority: priorities[index % priorities.length],
      status: index % 2 === 0 ? 'Pending' : 'Completed',
    }));

    const startTime = performance.now();
    const pendingHighBiology = filterTasks(largeTaskList, {
      status: 'Pending',
      priority: 'High',
      searchQuery: 'BIOLOGY',
    });
    const allPending = filterTasks(largeTaskList, {
      status: 'Pending',
      priority: 'All',
      searchQuery: '',
    });
    const elapsedMs = performance.now() - startTime;

    expect(allPending).toHaveLength(100);
    // Index must satisfy: index % 2 === 0 (Pending), index % 3 === 2 (High), index % 4 === 0 (Biology)
    // i.e., index % 12 === 8 for 0 <= index < 200 -> 16 matches
    expect(pendingHighBiology).toHaveLength(16);
    expect(
      pendingHighBiology.every(
        (task) =>
          task.status === 'Pending' &&
          task.priority === 'High' &&
          task.title.toLowerCase().includes('biology')
      )
    ).toBe(true);
    expect(elapsedMs).toBeLessThan(1000);
  });
});
