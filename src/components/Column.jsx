import { useDroppable } from '@dnd-kit/core';
import { Plus, Inbox } from 'lucide-react';
import { TaskCard } from './TaskCard';

const COLUMN_CONFIG = {
  todo: { label: 'To Do', color: 'var(--status-todo)' },
  in_progress: { label: 'In Progress', color: 'var(--status-in-progress)' },
  in_review: { label: 'In Review', color: 'var(--status-in-review)' },
  done: { label: 'Done', color: 'var(--status-done)' },
};

export function Column({ status, tasks, onAddTask, onEditTask, onDeleteTask }) {
  const config = COLUMN_CONFIG[status];
  const { setNodeRef, isOver, active } = useDroppable({
    id: status,
    data: { type: 'column', status },
  });

  // Only show drop indicator if dragging a task from a different column
  const showDropIndicator = isOver && active?.data?.current?.task?.status !== status;

  return (
    <div className={`column ${showDropIndicator ? 'column-drop-target' : ''}`}>
      <div className="column-header">
        <div className="column-header-left">
          <span className="column-status-dot" style={{ backgroundColor: config.color }} />
          <span className="column-title">{config.label}</span>
          <span className="column-count">{tasks.length}</span>
        </div>
        <button
          className="btn-icon"
          onClick={() => onAddTask(status)}
          title={`Add task to ${config.label}`}
        >
          <Plus size={16} />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={`column-body ${isOver ? 'drag-over' : ''}`}
      >
        {tasks.length === 0 ? (
          <div className="empty-state">
            <Inbox size={32} />
            <p>No tasks yet</p>
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
