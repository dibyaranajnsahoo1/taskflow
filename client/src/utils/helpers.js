import { format, formatDistanceToNow, isToday, isTomorrow, isPast, parseISO } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (isToday(d))    return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  return format(d, 'MMM d, yyyy');
};

export const formatRelative = (date) => {
  if (!date) return '';
  return formatDistanceToNow(typeof date === 'string' ? parseISO(date) : date, { addSuffix: true });
};

export const isOverdue = (date, status) => {
  if (!date || status === 'completed') return false;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isPast(d) && !isToday(d);
};

export const priorityConfig = {
  high:   { label: 'High',   cls: 'pri-high',   dot: 'bg-red-500'     },
  medium: { label: 'Medium', cls: 'pri-medium',  dot: 'bg-amber-500'   },
  low:    { label: 'Low',    cls: 'pri-low',     dot: 'bg-emerald-500' }
};

export const statusConfig = {
  'pending':     { label: 'Pending',     cls: 'sta-pending'     },
  'in-progress': { label: 'In Progress', cls: 'sta-in-progress' },
  'completed':   { label: 'Completed',   cls: 'sta-completed'   }
};

export const roleConfig = {
  admin: { label: 'Admin', cls: 'text-brand-700 bg-brand-50 dark:bg-brand-950 border-brand-200 dark:border-brand-800' },
  user:  { label: 'User',  cls: 'text-gray-600 bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700' }
};

export const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const cn = (...classes) => classes.filter(Boolean).join(' ');
