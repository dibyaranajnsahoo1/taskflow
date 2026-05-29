import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Columns } from 'lucide-react';
import {
  DndContext, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTasks } from '../context/TaskContext';
import { priorityConfig, cn } from '../utils/helpers';
import TaskModal from '../components/tasks/TaskModal';

const COLUMNS = [
  { id: 'pending',     label: 'Pending',     color: 'border-t-gray-400',    count_color: 'bg-gray-100 text-gray-600'    },
  { id: 'in-progress', label: 'In Progress', color: 'border-t-brand-500',   count_color: 'bg-brand-50 text-brand-700'   },
  { id: 'completed',   label: 'Completed',   color: 'border-t-emerald-500', count_color: 'bg-emerald-50 text-emerald-700' }
];

function KanbanCard({ task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task._id });
  const priority = priorityConfig[task.priority];

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes} {...listeners}
      className={cn(
        'card p-3.5 cursor-grab active:cursor-grabbing select-none hover:shadow-card-hover transition-shadow',
        isDragging && 'opacity-40'
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-gray-800 dark:text-white leading-snug line-clamp-2">{task.title}</p>
        <span className={cn('badge border flex-shrink-0', priority.color, priority.bg, priority.border)}>
          {priority.label}
        </span>
      </div>
      {task.description && (
        <p className="text-xs text-gray-400 line-clamp-2 mb-2">{task.description}</p>
      )}
      {task.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-surface-100 dark:bg-gray-800 text-gray-500 dark:text-gray-300 rounded-full">#{tag}</span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Kanban() {
  const { tasks, fetchTasks, updateStatus, loading } = useTasks();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeId, setActiveId]   = useState(null);

  useEffect(() => { fetchTasks({ limit: 100 }); }, []);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const columns = COLUMNS.map(col => ({
    ...col,
    tasks: tasks.filter(t => t.status === col.id)
  }));

  const activeTask = tasks.find(t => t._id === activeId);

  const handleDragEnd = async ({ active, over }) => {
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const targetColumn = COLUMNS.find(col => col.id === over.id);
    if (targetColumn) {
      await updateStatus(active.id, targetColumn.id);
    } else {
      const overTask = tasks.find(t => t._id === over.id);
      if (overTask && overTask.status !== tasks.find(t => t._id === active.id)?.status) {
        await updateStatus(active.id, overTask.status);
      }
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 flex-shrink-0">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Kanban Board</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Drag tasks between columns to update status</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus size={16} /> New Task
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-3 gap-4 flex-1">
          {COLUMNS.map(col => (
            <div key={col.id} className="space-y-3">
              <div className="h-8 skeleton rounded-lg w-24" />
              {[...Array(3)].map((_, i) => <div key={i} className="h-24 skeleton rounded-xl" />)}
            </div>
          ))}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={({ active }) => setActiveId(active.id)}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 min-h-0">
            {columns.map(col => (
              <motion.div
                key={col.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col min-h-0"
              >
                <div className={`card border-t-2 ${col.color} flex flex-col min-h-0`}>
                  {/* Column header */}
                  <div className="flex items-center justify-between p-4 border-b border-surface-100 dark:border-gray-800 flex-shrink-0">
                    <span className="font-semibold text-sm text-gray-700 dark:text-white">{col.label}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${col.count_color}`}>
                      {col.tasks.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-none">
                    <SortableContext items={col.tasks.map(t => t._id)} strategy={verticalListSortingStrategy}>
                      {col.tasks.map(task => (
                        <KanbanCard key={task._id} task={task} />
                      ))}
                    </SortableContext>

                    {col.tasks.length === 0 && (
                      <div className="py-8 text-center">
                        <Columns size={24} className="text-surface-300 mx-auto mb-2" />
                        <p className="text-xs text-gray-400">No tasks here</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <DragOverlay>
            {activeTask && (
              <div className="card p-3.5 shadow-modal rotate-2 opacity-90 w-72">
                <p className="text-sm font-medium text-gray-800 dark:text-white">{activeTask.title}</p>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      )}

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
