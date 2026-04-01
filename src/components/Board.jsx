import { useState, useMemo, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  pointerWithin,
} from '@dnd-kit/core';
import { Column } from './Column';
import { LabelBadge } from './LabelBadge';
import { DueDateBadge } from './DueDateBadge';

const STATUSES = ['todo', 'in_progress', 'in_review', 'done'];

export function Board({
  tasks,
  onMoveTask,
  onEditTask,
  onDeleteTask,
  onAddTask,
  activeFilter,
}) {
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    })
  );

  const filteredTasks = useMemo(() => {
    if (!activeFilter) return tasks;
    return tasks.filter(task =>
      task.labels?.some(label => label.id === activeFilter)
    );
  }, [tasks, activeFilter]);

  const tasksByStatus = useMemo(() => {
    const grouped = {};
    STATUSES.forEach(status => {
      grouped[status] = filteredTasks
        .filter(t => t.status === status)
        .sort((a, b) => a.position - b.position);
    });
    return grouped;
  }, [filteredTasks]);

  const findTaskById = useCallback(
    (id) => tasks.find(t => t.id === id),
    [tasks]
  );

  const handleDragStart = useCallback((event) => {
    const task = findTaskById(event.active.id);
    if (task) {
      setActiveTask(task);
      document.body.style.cursor = 'grabbing';
    }
  }, [findTaskById]);

  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    document.body.style.cursor = '';
    setActiveTask(null);

    if (!over) return;

    const draggedTask = findTaskById(active.id);
    if (!draggedTask) return;

    // The "over" is always a column (droppable), since cards are just draggable
    const targetStatus = over.id;
    if (!STATUSES.includes(targetStatus)) return;

    // Only move if status actually changed
    if (draggedTask.status === targetStatus) return;

    const targetTasks = tasksByStatus[targetStatus] || [];
    const newPosition = targetTasks.length > 0
      ? Math.max(...targetTasks.map(t => t.position)) + 1
      : 0;

    onMoveTask(active.id, targetStatus, newPosition);
  }, [findTaskById, tasksByStatus, onMoveTask]);

  const handleDragCancel = useCallback(() => {
    document.body.style.cursor = '';
    setActiveTask(null);
  }, []);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="board">
        {STATUSES.map(status => (
          <Column
            key={status}
            status={status}
            tasks={tasksByStatus[status] || []}
            onAddTask={onAddTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
          />
        ))}
      </div>

      <DragOverlay
        dropAnimation={{
          duration: 350,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {activeTask ? (
          <div className="drag-overlay-wrapper">
            <div className="task-card drag-overlay-card">
              {activeTask.labels && activeTask.labels.length > 0 && (
                <div className="task-card-labels">
                  {activeTask.labels.map(label => (
                    <LabelBadge key={label.id} label={label} />
                  ))}
                </div>
              )}
              <div className="task-card-title">{activeTask.title}</div>
              {activeTask.description && (
                <div className="task-card-description">{activeTask.description}</div>
              )}
              <div className="task-card-footer">
                <div className="task-card-meta">
                  <DueDateBadge dueDate={activeTask.due_date} status={activeTask.status} />
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
