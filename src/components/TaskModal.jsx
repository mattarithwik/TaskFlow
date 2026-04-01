import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

const DEFAULT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316',
  '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7',
];

export function TaskModal({ isOpen, onClose, onSubmit, labels, onCreateLabel, onDeleteLabel, initialData, initialStatus }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [dueDate, setDueDate] = useState('');
  const [selectedLabelIds, setSelectedLabelIds] = useState([]);
  const [showLabelManager, setShowLabelManager] = useState(false);
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState(DEFAULT_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);

  const isEditing = !!initialData;

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setStatus(initialData.status || 'todo');
      setDueDate(initialData.due_date || '');
      setSelectedLabelIds(initialData.labels?.map(l => l.id) || []);
    } else {
      setTitle('');
      setDescription('');
      setStatus(initialStatus || 'todo');
      setDueDate('');
      setSelectedLabelIds([]);
    }
    setShowLabelManager(false);
    setNewLabelName('');
  }, [initialData, initialStatus, isOpen]);

  if (!isOpen) return null;

  const toggleLabel = (id) => {
    setSelectedLabelIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleCreateLabel = async () => {
    if (!newLabelName.trim()) return;
    try {
      const label = await onCreateLabel(newLabelName.trim(), newLabelColor);
      setSelectedLabelIds(prev => [...prev, label.id]);
      setNewLabelName('');
      setNewLabelColor(DEFAULT_COLORS[(labels.length + 1) % DEFAULT_COLORS.length]);
    } catch (_) {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        id: initialData?.id,
        title: title.trim(),
        description: description.trim() || null,
        status,
        due_date: dueDate || null,
        labelIds: selectedLabelIds,
      });
      onClose();
    } catch (_) {}
    finally { setSubmitting(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEditing ? 'Edit Task' : 'New Task'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="task-title">Title *</label>
              <input id="task-title" className="form-input" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to be done?" autoFocus required />
            </div>

            <div className="form-group">
              <label htmlFor="task-description">Description</label>
              <textarea id="task-description" className="form-textarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add more details..." rows={3} />
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label htmlFor="task-status">Status</label>
                <select id="task-status" className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="in_review">In Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label htmlFor="task-due-date">Due Date</label>
                <input id="task-due-date" className="form-input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label>Labels</label>
              {labels.length > 0 && (
                <div className="labels-selector">
                  {labels.map(label => (
                    <button
                      key={label.id}
                      type="button"
                      className={`label-option ${selectedLabelIds.includes(label.id) ? 'selected' : ''}`}
                      style={{ color: label.color, ...(selectedLabelIds.includes(label.id) ? { backgroundColor: `${label.color}20` } : {}) }}
                      onClick={() => toggleLabel(label.id)}
                    >
                      <span className="label-dot" style={{ backgroundColor: label.color }} />
                      {label.name}
                    </button>
                  ))}
                </div>
              )}

              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowLabelManager(!showLabelManager)} style={{ marginTop: 'var(--space-sm)' }}>
                <Plus size={14} />
                {showLabelManager ? 'Hide label manager' : 'Manage labels'}
              </button>

              {showLabelManager && (
                <div className="label-manager">
                  <div className="label-create-row">
                    <input className="form-input" type="text" value={newLabelName} onChange={(e) => setNewLabelName(e.target.value)} placeholder="Label name..." onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCreateLabel(); } }} />
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleCreateLabel} disabled={!newLabelName.trim()}>Add</button>
                  </div>
                  <div className="label-color-picker">
                    {DEFAULT_COLORS.map(color => (
                      <button key={color} type="button" className={`label-color-swatch ${newLabelColor === color ? 'selected' : ''}`} style={{ backgroundColor: color }} onClick={() => setNewLabelColor(color)} />
                    ))}
                  </div>
                  {labels.length > 0 && (
                    <div className="label-list">
                      {labels.map(label => (
                        <div key={label.id} className="label-list-item">
                          <div className="label-list-item-left">
                            <span style={{ backgroundColor: label.color, width: 10, height: 10, borderRadius: '50%', display: 'inline-block' }} />
                            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>{label.name}</span>
                          </div>
                          <button type="button" className="btn-icon btn-danger" onClick={() => onDeleteLabel(label.id)}><Trash2 size={12} /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={!title.trim() || submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
