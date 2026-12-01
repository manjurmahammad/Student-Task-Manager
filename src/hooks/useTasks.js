import { useCallback, useMemo, useRef, useState } from 'react';
import { loadTasks, saveTasks } from '../services/taskStorage.js';
import { getTodayLocalISO } from '../utils/dateUtils.js';
import { computeDashboardStats, filterTasks } from '../utils/taskUtils.js';
import { validateTaskInput } from '../utils/taskValidation.js';

const DEFAULT_FILTERS = {
  status: 'All',
  priority: 'All',
  searchQuery: '',
};

function generateTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Centralized state hook for Student Task Manager.
 * Manages persisted tasks, derived stats & filters, edit state, validation, and user feedback.
 */
export function useTasks() {
  const [initialResult] = useState(() => loadTasks());
  const [tasks, setTasks] = useState(initialResult.data);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [editingTask, setEditingTask] = useState(null);
  const [feedback, setFeedback] = useState(() =>
    initialResult.ok ? null : { type: 'error', message: initialResult.error }
  );

  // Keep a synchronous reference to the latest tasks list so sequential or rapid updates never read stale state.
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const commitTasks = useCallback((nextTasks, successMessage) => {
    const saveResult = saveTasks(nextTasks);
    if (!saveResult.ok) {
      setFeedback({ type: 'error', message: saveResult.error });
      return { ok: false };
    }

    tasksRef.current = nextTasks;
    setTasks(nextTasks);
    setFeedback({ type: 'success', message: successMessage });
    return { ok: true };
  }, []);

  const addTask = useCallback(
    (input) => {
      const validation = validateTaskInput(input);
      if (!validation.isValid) {
        return { ok: false, errors: validation.errors };
      }

      const now = new Date().toISOString();
      const newTask = {
        id: generateTaskId(),
        ...validation.normalized,
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
      };

      const nextTasks = [newTask, ...tasksRef.current];
      return commitTasks(nextTasks, 'Task created successfully.');
    },
    [commitTasks]
  );

  const updateTask = useCallback(
    (id, input) => {
      const validation = validateTaskInput(input);
      if (!validation.isValid) {
        return { ok: false, errors: validation.errors };
      }

      const exists = tasksRef.current.some((task) => task.id === id);
      if (!exists) {
        return { ok: false };
      }

      const now = new Date().toISOString();
      const nextTasks = tasksRef.current.map((task) =>
        task.id === id
          ? {
            ...task,
            ...validation.normalized,
            updatedAt: now,
          }
          : task
      );

      const result = commitTasks(nextTasks, 'Task updated successfully.');
      if (result.ok) {
        setEditingTask(null);
      }
      return result;
    },
    [commitTasks]
  );

  const toggleTaskStatus = useCallback(
    (id) => {
      const target = tasksRef.current.find((task) => task.id === id);
      if (!target) {
        return { ok: false };
      }

      const nextStatus = target.status === 'Completed' ? 'Pending' : 'Completed';
      const now = new Date().toISOString();
      const nextTasks = tasksRef.current.map((task) =>
        task.id === id
          ? {
            ...task,
            status: nextStatus,
            updatedAt: now,
          }
          : task
      );

      const message =
        nextStatus === 'Completed'
          ? 'Task marked as completed.'
          : 'Task reopened as pending.';
      return commitTasks(nextTasks, message);
    },
    [commitTasks]
  );

  const deleteTask = useCallback(
    (id) => {
      const exists = tasksRef.current.some((task) => task.id === id);
      if (!exists) {
        return { ok: false };
      }

      const nextTasks = tasksRef.current.filter((task) => task.id !== id);
      const result = commitTasks(nextTasks, 'Task deleted successfully.');
      if (result.ok) {
        setEditingTask((current) => (current && current.id === id ? null : current));
      }
      return result;
    },
    [commitTasks]
  );

  const startEditing = useCallback((task) => {
    setEditingTask(task);
  }, []);

  const cancelEditing = useCallback(() => {
    setEditingTask(null);
  }, []);

  const setStatusFilter = useCallback((status) => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const setPriorityFilter = useCallback((priority) => {
    setFilters((prev) => ({ ...prev, priority }));
  }, []);

  const setSearchQuery = useCallback((searchQuery) => {
    setFilters((prev) => ({ ...prev, searchQuery }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const stats = useMemo(
    () => computeDashboardStats(tasks, getTodayLocalISO()),
    [tasks]
  );

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters]
  );

  const hasActiveFilters =
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.searchQuery.trim() !== '';

  return {
    tasks,
    filteredTasks,
    stats,
    filters,
    hasActiveFilters,
    isLoading: false,
    editingTask,
    feedback,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    startEditing,
    cancelEditing,
    setStatusFilter,
    setPriorityFilter,
    setSearchQuery,
    clearFilters,
    dismissFeedback,
  };
}

export default useTasks;
