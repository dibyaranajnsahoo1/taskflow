import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Tag } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';
import { taskSchema } from '../../utils/validations';
import toast from 'react-hot-toast';

export default function TaskModal({ open, onClose, task = null }) {
  const { createTask, updateTask } = useTasks();
  const [tagInput, setTagInput] = useState('');
  const isEdit = !!task;

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '', description: '', status: 'pending',
      priority: 'medium', dueDate: '', tags: []
    }
  });

  const tags = watch('tags') || [];

  useEffect(() => {
    if (open) {
      if (task) {
        reset({
          title:       task.title,
          description: task.description || '',
          status:      task.status,
          priority:    task.priority,
          dueDate:     task.dueDate ? task.dueDate.slice(0, 10) : '',
          tags:        task.tags || []
        });
      } else {
        reset({ title: '', description: '', status: 'pending', priority: 'medium', dueDate: '', tags: [] });
      }
    }
  }, [open, task]);

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t) && tags.length < 10) {
      setValue('tags', [...tags, t]);
      setTagInput('');
    }
  };

  const removeTag = (tag) => setValue('tags', tags.filter(t => t !== tag));

  const onSubmit = async (data) => {
    try {
      if (isEdit) {
        await updateTask(task._id, data);
      } else {
        await createTask(data);
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: .97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: .97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative w-full max-w-lg card shadow-modal z-10 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
              <h2 className="font-display font-bold text-gray-900 dark:text-white">{isEdit ? 'Edit Task' : 'New Task'}</h2>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-100 text-gray-400">
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="label">Title *</label>
                <input {...register('title')} className={`input ${errors.title ? 'border-red-400' : ''}`} placeholder="Task title…" autoFocus />
                {errors.title && <p className="mt-1.5 text-xs text-red-500">{errors.title.message}</p>}
              </div>

              <div>
                <label className="label">Description</label>
                <textarea {...register('description')} rows={3} className="input resize-none" placeholder="Add more details…" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Priority</label>
                  <select {...register('priority')} className="input">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="label">Status</label>
                  <select {...register('status')} className="input">
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Due Date</label>
                <input {...register('dueDate')} type="date" className="input" min={new Date().toISOString().slice(0, 10)} />
              </div>

              {/* Tags */}
              <div>
                <label className="label">Tags</label>
                <div className="flex gap-2">
                  <input
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                    className="input flex-1"
                    placeholder="Add tag…"
                    maxLength={30}
                  />
                  <button type="button" onClick={addTag} className="btn-secondary flex-shrink-0 px-3">
                    <Plus size={15} />
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tags.map(tag => (
                      <span key={tag} className="flex items-center gap-1.5 px-2.5 py-1 bg-brand-50 text-brand-700 text-xs rounded-full font-medium border border-brand-200">
                        <Tag size={10} /> {tag}
                        <button type="button" onClick={() => removeTag(tag)} className="text-brand-400 hover:text-brand-700">
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">
                  {isSubmitting
                    ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    : isEdit ? 'Save Changes' : 'Create Task'
                  }
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
