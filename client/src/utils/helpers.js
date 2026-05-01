import { format, formatDistanceToNow, isPast, isToday } from 'date-fns';

/** Format a date string into readable format */
export const formatDate = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'MMM d, yyyy');
};

/** Relative time like "3 days ago" */
export const timeAgo = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

/** Check if date is overdue (past and not today) */
export const isOverdue = (date) => {
  if (!date) return false;
  const d = new Date(date);
  return isPast(d) && !isToday(d);
};

/** Get initials from a name */
export const getInitials = (name = '') => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/** Generate a consistent color from string (for avatars) */
export const stringToColor = (str = '') => {
  const colors = [
    '#6366f1', '#8b5cf6', '#ec4899', '#14b8a6',
    '#f59e0b', '#10b981', '#3b82f6', '#ef4444',
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

/** Status display config */
export const statusConfig = {
  todo:        { label: 'To Do',       color: 'status-todo',        dot: 'bg-gray-400' },
  'in-progress': { label: 'In Progress', color: 'status-in-progress', dot: 'bg-blue-500' },
  completed:   { label: 'Completed',   color: 'status-completed',   dot: 'bg-emerald-500' },
};

/** Priority display config */
export const priorityConfig = {
  low:    { label: 'Low',    color: 'priority-low',    icon: '↓' },
  medium: { label: 'Medium', color: 'priority-medium', icon: '→' },
  high:   { label: 'High',   color: 'priority-high',   icon: '↑' },
  urgent: { label: 'Urgent', color: 'priority-urgent', icon: '⚡' },
};