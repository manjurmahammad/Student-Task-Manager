import DashboardStats from './components/DashboardStats.jsx';
import FeedbackBanner from './components/FeedbackBanner.jsx';
import Header from './components/Header.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import { useTasks } from './hooks/useTasks.js';
import { useTheme } from './hooks/useTheme.js';

export function App() {
  const { themePreference, setThemePreference } = useTheme();
  const {
    tasks,
    filteredTasks,
    stats,
    filters,
    hasActiveFilters,
    isLoading,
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
  } = useTasks();

  const handleFormSubmit = (input) => {
    if (editingTask) {
      return updateTask(editingTask.id, input);
    }
    return addTask(input);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-bg text-text-primary transition-colors">
      <Header
        totalCount={tasks.length}
        themePreference={themePreference}
        onSelectTheme={setThemePreference}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />
        {stats.overdue > 0 && (
          <section
            aria-label="Overdue task warning"
            className="flex items-center gap-3 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-medium text-danger-text shadow-card transition-colors"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5 shrink-0"
            >
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <path d="M12 9v4M12 17h.01" />
            </svg>
            <span>
              Warning: You have {stats.overdue}{' '}
              {stats.overdue === 1 ? 'overdue task' : 'overdue tasks'} that{' '}
              {stats.overdue === 1 ? 'needs' : 'need'} your attention.
            </span>
          </section>
        )}
        <DashboardStats stats={stats} isLoading={isLoading} />

        <div
          data-testid="dashboard-workspace"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
        >
          <aside className="lg:col-span-4 lg:sticky lg:top-6">
            <TaskForm
              editingTask={editingTask}
              onSubmit={handleFormSubmit}
              onCancelEdit={cancelEditing}
            />
          </aside>

          <div className="min-w-0 space-y-6 lg:col-span-8">
            <TaskFilters
              filters={filters}
              onStatusChange={setStatusFilter}
              onPriorityChange={setPriorityFilter}
              onSearchChange={setSearchQuery}
              onClearFilters={clearFilters}
              hasActiveFilters={hasActiveFilters}
            />
            <TaskList
              tasks={filteredTasks}
              totalTaskCount={tasks.length}
              hasActiveFilters={hasActiveFilters}
              isLoading={isLoading}
              onToggleStatus={toggleTaskStatus}
              onEdit={startEditing}
              onDelete={deleteTask}
              onClearFilters={clearFilters}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
