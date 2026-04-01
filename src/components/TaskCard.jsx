import { useDraggable } from '@dnd-kit/core';
import { Trash2, Edit3 } from 'lucide-react';
import { LabelBadge } from './LabelBadge';
import { DueDateBadge } from './DueDateBadge';

export function TaskCard({ task, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
  } = useDraggable({
    id: task.id,
    data: { type: 'task', task },
  });

  return (
    <div
      ref={setNodeRef}
      className={`task-card ${isDragging ? 'dragging' : ''}`}
      {...attributes}
      {...listeners}
    >
      {/* Labels */}
      {task.labels && task.labels.length > 0 && (
        <div className="task-card-labels">
          {task.labels.map(label => (
            <LabelBadge key={label.id} label={label} />
          ))}
        </div>
      )}

      {/* Title */}
      <div className="task-card-title">{task.title}</div>

      {/* Description preview */}
      {task.description && (
        <div className="task-card-description">{task.description}</div>
      )}

      {/* Footer */}
      <div className="task-card-footer">
        <div className="task-card-meta">
          <DueDateBadge dueDate={task.due_date} status={task.status} />
        </div>
        <div className="task-card-actions">
          <button
            className="btn-icon"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            title="Edit task"
          >
            <Edit3 size={14} />
          </button>
          <button
            className="btn-icon btn-danger"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            title="Delete task"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
