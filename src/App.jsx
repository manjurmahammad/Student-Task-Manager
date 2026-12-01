import DashboardStats from './components/DashboardStats.jsx';
import FeedbackBanner from './components/FeedbackBanner.jsx';
import Header from './components/Header.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import { useTasks } from './hooks/useTasks.js';

export function App() {
  const {
    tasks,
    filteredTasks,
    stats,
    filters,
    hasActiveFilters,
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
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      <Header totalCount={tasks.length} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />
        <DashboardStats stats={stats} />
        <TaskForm
          editingTask={editingTask}
          onSubmit={handleFormSubmit}
          onCancelEdit={cancelEditing}
        />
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
          onToggleStatus={toggleTaskStatus}
          onEdit={startEditing}
          onDelete={deleteTask}
          onClearFilters={clearFilters}
        />
      </main>
    </div>
  );
}

export default App;
