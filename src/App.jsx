import { useState } from 'react';
import { Plus, LayoutGrid, Filter, AlertCircle } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { useTasks } from './hooks/useTasks';
import { useLabels } from './hooks/useLabels';
import { Board } from './components/Board';
import { TaskModal } from './components/TaskModal';

export default function App() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const { tasks, loading: tasksLoading, error, createTask, updateTask, updateTaskLabels, moveTask, deleteTask } = useTasks(user);
  const { labels, createLabel, deleteLabel } = useLabels(user);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [modalInitialStatus, setModalInitialStatus] = useState('todo');
  const [activeFilter, setActiveFilter] = useState(null);

  if (authLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Setting up your board...</p>
      </div>
    );
  }

  if (authError || !user) {
    return (
      <div className="loading-screen">
        <AlertCircle size={40} style={{ color: 'var(--accent-danger)' }} />
        <p style={{ color: 'var(--accent-danger)', maxWidth: 400, textAlign: 'center' }}>
          {authError || 'Failed to authenticate. Please refresh the page.'}
        </p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  const openModal = (status = 'todo', task = null) => {
    setEditingTask(task);
    setModalInitialStatus(status);
    setIsModalOpen(true);
  };

  const handleSubmitTask = async (taskData) => {
    if (taskData.id) {
      await updateTask(taskData.id, {
        title: taskData.title,
        description: taskData.description,
        status: taskData.status,
        due_date: taskData.due_date,
      });
      await updateTaskLabels(taskData.id, taskData.labelIds);
    } else {
      await createTask(taskData);
    }
  };

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const overdueTasks = tasks.filter(t => {
    if (!t.due_date || t.status === 'done') return false;
    const now = new Date(); now.setHours(0, 0, 0, 0);
    return new Date(t.due_date + 'T00:00:00') < now;
  }).length;

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="header-logo">
            <div className="logo-icon"><LayoutGrid size={18} /></div>
            <h1>TaskFlow</h1>
          </div>
        </div>
        <div className="header-right">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)', marginRight: 'var(--space-md)' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
              {doneTasks}/{totalTasks} done
            </span>
            {overdueTasks > 0 && (
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertCircle size={12} />
                {overdueTasks} overdue
              </span>
            )}
          </div>
          <button className="btn btn-primary" onClick={() => openModal('todo')}>
            <Plus size={16} /> New Task
          </button>
        </div>
      </header>

      {labels.length > 0 && (
        <div className="toolbar">
          <div className="toolbar-left">
            <Filter size={14} style={{ color: 'var(--text-tertiary)' }} />
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginRight: '4px' }}>Filter:</span>
            {labels.map(label => (
              <button
                key={label.id}
                className={`filter-label ${activeFilter === label.id ? 'active' : ''}`}
                style={{
                  color: label.color,
                  backgroundColor: activeFilter === label.id ? `${label.color}20` : 'transparent',
                }}
                onClick={() => setActiveFilter(prev => prev === label.id ? null : label.id)}
              >
                <span className="dot" style={{ backgroundColor: label.color }} />
                {label.name}
              </button>
            ))}
            {activeFilter && (
              <button className="btn btn-ghost btn-sm" onClick={() => setActiveFilter(null)} style={{ fontSize: 'var(--font-size-xs)' }}>
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="error-banner"><AlertCircle size={16} />{error}</div>
      )}

      {tasksLoading ? (
        <div className="loading-screen" style={{ height: 'auto', flex: 1 }}>
          <div className="loading-spinner" />
          <p>Loading tasks...</p>
        </div>
      ) : (
        <Board
          tasks={tasks}
          onMoveTask={moveTask}
          onEditTask={(task) => openModal(task.status, task)}
          onDeleteTask={deleteTask}
          onAddTask={(status) => openModal(status)}
          activeFilter={activeFilter}
        />
      )}

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingTask(null); }}
        onSubmit={handleSubmitTask}
        labels={labels}
        onCreateLabel={createLabel}
        onDeleteLabel={deleteLabel}
        initialData={editingTask}
        initialStatus={modalInitialStatus}
      />
    </div>
  );
}
