import { Calendar, Clock, AlertTriangle } from 'lucide-react';

export function DueDateBadge({ dueDate, status }) {
  if (!dueDate) return null;

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(dueDate + 'T00:00:00');
  const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));

  let urgency;
  let icon;
  let label;

  if (status === 'done') {
    urgency = 'completed';
    icon = <Calendar size={12} />;
    label = formatDate(due);
  } else if (diffDays < 0) {
    urgency = 'overdue';
    icon = <AlertTriangle size={12} />;
    label = `${Math.abs(diffDays)}d overdue`;
  } else if (diffDays === 0) {
    urgency = 'overdue';
    icon = <AlertTriangle size={12} />;
    label = 'Due today';
  } else if (diffDays <= 2) {
    urgency = 'due-soon';
    icon = <Clock size={12} />;
    label = diffDays === 1 ? 'Tomorrow' : `${diffDays}d left`;
  } else {
    urgency = 'upcoming';
    icon = <Calendar size={12} />;
    label = formatDate(due);
  }

  return (
    <span className={`due-date-badge ${urgency}`}>
      {icon}
      {label}
    </span>
  );
}

function formatDate(date) {
  const now = new Date();
  const isThisYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(isThisYear ? {} : { year: 'numeric' }),
  });
}
