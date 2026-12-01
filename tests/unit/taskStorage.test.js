import { describe, expect, it, vi } from 'vitest';
import {
  STORAGE_KEY,
  clearTasks,
  loadTasks,
  saveTasks,
} from '../../src/services/taskStorage.js';

describe('taskStorage', () => {
  it('returns an empty array when storage key is missing', () => {
    const result = loadTasks();
    expect(result).toEqual({ ok: true, data: [], error: null });
  });

  it('saves and loads valid task records accurately', () => {
    const tasks = [
      {
        id: 'task-1',
        title: 'Complete Physics Worksheet',
        description: 'Problems 1 to 10',
        priority: 'High',
        dueDate: '2026-12-02',
        status: 'Pending',
        createdAt: '2026-11-30T10:00:00.000Z',
        updatedAt: '2026-11-30T10:00:00.000Z',
      },
    ];

    expect(saveTasks(tasks)).toEqual({ ok: true, error: null });
    expect(loadTasks()).toEqual({ ok: true, data: tasks, error: null });
  });

  it('recovers gracefully from corrupted JSON or non-array payloads', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    const corrupted = loadTasks();
    expect(corrupted.ok).toBe(false);
    expect(corrupted.data).toEqual([]);
    expect(corrupted.error).toBe('Unable to load saved tasks from browser storage.');

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ unexpected: true }));
    const nonArray = loadTasks();
    expect(nonArray.ok).toBe(false);
    expect(nonArray.data).toEqual([]);
  });

  it('filters out invalid items inside a stored task array without crashing', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        null,
        { id: '', title: 'Missing id' },
        { id: 't-valid', title: 'Valid task', priority: 'InvalidPriority', status: 'Pending' },
      ])
    );

    const result = loadTasks();
    expect(result.ok).toBe(true);
    expect(result.data).toHaveLength(1);
    expect(result.data[0].id).toBe('t-valid');
    expect(result.data[0].priority).toBe('Medium');
  });

  it('handles localStorage read/write exceptions and clears tasks cleanly', () => {
    const setItemSpy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

    const saveResult = saveTasks([]);
    expect(saveResult).toEqual({
      ok: false,
      error: 'Unable to save tasks to browser storage.',
    });
    setItemSpy.mockRestore();

    const getItemSpy = vi
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('SecurityError');
      });

    const loadResult = loadTasks();
    expect(loadResult).toEqual({
      ok: false,
      data: [],
      error: 'Unable to load saved tasks from browser storage.',
    });
    getItemSpy.mockRestore();

    saveTasks([
      {
        id: 't1',
        title: 'Cleanup test',
        description: '',
        priority: 'Low',
        dueDate: '',
        status: 'Pending',
        createdAt: '2026-11-30T10:00:00.000Z',
        updatedAt: '2026-11-30T10:00:00.000Z',
      },
    ]);
    expect(clearTasks()).toEqual({ ok: true, error: null });
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
