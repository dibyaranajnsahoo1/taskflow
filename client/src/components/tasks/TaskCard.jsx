import { useState } from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal, Calendar, Tag, Edit2, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';
import { formatDate, isOverdue, priorityConfig, statusConfig, cn } from '../../utils/helpers';
import Badge from '../ui/Badge';
import ConfirmDialog from '../ui/ConfirmDialog';

export default function TaskCard({ task, compact = false, onEdit, selected, onSelect }) {
  const { updateStatus, deleteTask } = useTasks();
  const [menuOpen, setMenuOpen]   = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  const pri    = priorityConfig[task.priority] || priorityConfig.medium;
  const sta    = statusConfig[task.status]     || statusConfig.pending;
  const over   = isOverdue(task.dueDate, task.status);
  const isDone = task.status === 'completed';

  const handleToggle = async (e) => {
    e.stopPropagation();
    await updateStatus(task._id, isDone ? 'pending' : 'completed');
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteTask(task._id); } finally { setDeleting(false); setConfirmDel(false); }
  };

  /* ── Compact row (dashboard) ── */
  if (compact) {
    return (
      <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-50 dark:hover:bg-gray-800/50 transition-colors group">
        <button onClick={handleToggle} className="flex-shrink-0 text-gray-300 hover:text-emerald-500 transition-colors">
          {isDone ? <CheckCircle2 size={17} className="text-emerald-500" /> : <Circle size={17} />}
        </button>
        <div className="flex-1 min-w-0">
          <p className={cn('text-sm font-medium truncate', isDone && 'line-through text-gray-400 dark:text-gray-500')}>
            {task.title}
          </p>
          {task.dueDate && (
            <p className={cn('text-xs mt-0.5', over ? 'text-red-500' : 'text-gray-400')}>
              {formatDate(task.dueDate)}
            </p>
          )}
        </div>
        <Badge className={pri.cls} dot={pri.dot}>{pri.label}</Badge>
      </div>
    );
  }

  /* ── Full card ── */
  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: .97 }}
        className={cn(
          'card p-4 transition-all duration-150 group',
          selected ? 'ring-2 ring-brand-400' : 'hover:shadow-card-hover',
          isDone && 'opacity-70'
        )}
      >
        <div className="flex items-start gap-3">
          {/* Bulk select */}
          {onSelect && (
            <input type="checkbox" checked={!!selected}
              onChange={(e) => { e.stopPropagation(); onSelect(task._id); }}
              className="mt-0.5 w-4 h-4 rounded border-surface-300 text-brand-600 focus:ring-brand-400 flex-shrink-0 cursor-pointer"
            />
          )}

          {/* Complete toggle */}
          <button onClick={handleToggle} className="flex-shrink-0 mt-0.5 text-gray-300 hover:text-emerald-500 transition-colors">
            {isDone ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Circle size={18} />}
          </button>

          {/* Body */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className={cn('font-medium text-sm leading-snug dark:text-white', isDone && 'line-through text-gray-400 dark:text-gray-500')}>
                {task.title}
              </p>

              {/* Actions menu */}
              <div className="relative flex-shrink-0">
                <button
                  onClick={(e) => { e.stopPropagation(); setMenuOpen(v => !v); }}
                  className="p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-surface-100 dark:hover:bg-gray-700 text-gray-400 transition-all"
                >
                  <MoreHorizontal size={15} />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-36 card dark:bg-gray-900 shadow-modal z-20 py-1"
                    onMouseLeave={() => setMenuOpen(false)}>
                    <button onClick={() => { setMenuOpen(false); onEdit?.(task); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-surface-50 dark:hover:bg-gray-800">
                      <Edit2 size={12} /> Edit task
                    </button>
                    <button onClick={() => { setMenuOpen(false); setConfirmDel(true); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950">
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                )}
              </div>
            </div>

            {task.description && (
              <p className="text-xs text-gray-400 mt-1 line-clamp-2">{task.description}</p>
            )}

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              <Badge className={pri.cls} dot={pri.dot}>{pri.label}</Badge>
              <Badge className={sta.cls}>{sta.label}</Badge>

              {task.dueDate && (
                <span className={cn('flex items-center gap-1 text-xs', over ? 'text-red-500 font-semibold' : 'text-gray-400')}>
                  <Calendar size={11} />{formatDate(task.dueDate)}{over && ' · Overdue'}
                </span>
              )}

              {task.tags?.slice(0, 3).map(tag => (
                <span key={tag} className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
                  <Tag size={10} />{tag}
                </span>
              ))}
              {task.tags?.length > 3 && (
                <span className="text-xs text-gray-400">+{task.tags.length - 3}</span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      <ConfirmDialog
        open={confirmDel}
        onClose={() => setConfirmDel(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Task"
        message={`Delete "${task.title}"? This cannot be undone.`}
      />
    </>
  );
}
