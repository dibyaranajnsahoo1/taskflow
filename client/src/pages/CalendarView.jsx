import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalIcon } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, isToday, parseISO, startOfWeek, endOfWeek } from 'date-fns';
import { useTasks } from '../context/TaskContext';
import { priorityConfig, cn } from '../utils/helpers';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarView() {
  const { tasks, fetchTasks, loading } = useTasks();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay]   = useState(null);

  useEffect(() => {
    fetchTasks({ limit: 200 });
  }, []);

  const monthStart  = startOfMonth(currentMonth);
  const monthEnd    = endOfMonth(currentMonth);
  const calStart    = startOfWeek(monthStart);
  const calEnd      = endOfWeek(monthEnd);
  const calDays     = eachDayOfInterval({ start: calStart, end: calEnd });

  const getTasksForDay = (day) =>
    tasks.filter(t => t.dueDate && isSameDay(parseISO(t.dueDate), day));

  const selectedTasks = selectedDay ? getTasksForDay(selectedDay) : [];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Calendar</h1>
          <p className="text-sm text-gray-500 mt-0.5">Tasks by due date</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() - 1))} className="btn-secondary p-2">
            <ChevronLeft size={16} />
          </button>
          <span className="font-semibold text-sm text-gray-700 min-w-[120px] text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </span>
          <button onClick={() => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() + 1))} className="btn-secondary p-2">
            <ChevronRight size={16} />
          </button>
          <button onClick={() => setCurrentMonth(new Date())} className="btn-secondary text-xs">Today</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Calendar grid */}
        <div className="lg:col-span-2 card overflow-hidden">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b border-surface-200">
            {WEEKDAYS.map(d => (
              <div key={d} className="py-2 text-center text-xs font-semibold text-gray-400">{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {calDays.map((day, i) => {
              const dayTasks = getTasksForDay(day);
              const isSelected = selectedDay && isSameDay(day, selectedDay);
              const isCurrentMonth = isSameMonth(day, currentMonth);

              return (
                <button
                  key={i}
                  onClick={() => setSelectedDay(isSameDay(day, selectedDay) ? null : day)}
                  className={cn(
                    'min-h-[72px] p-1.5 border-b border-r border-surface-100 text-left transition-colors',
                    !isCurrentMonth && 'opacity-40',
                    isSelected && 'bg-brand-50',
                    isCurrentMonth && !isSelected && 'hover:bg-surface-50'
                  )}
                >
                  <span className={cn(
                    'inline-flex items-center justify-center w-6 h-6 text-xs font-medium rounded-full mb-1',
                    isToday(day) && 'bg-brand-600 text-white',
                    !isToday(day) && isSelected && 'bg-brand-100 text-brand-700',
                    !isToday(day) && !isSelected && 'text-gray-600'
                  )}>
                    {format(day, 'd')}
                  </span>
                  <div className="space-y-0.5">
                    {dayTasks.slice(0, 2).map(t => (
                      <div key={t._id} className={cn(
                        'text-[10px] px-1 py-0.5 rounded truncate font-medium',
                        priorityConfig[t.priority]?.bg,
                        priorityConfig[t.priority]?.color
                      )}>
                        {t.title}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <div className="text-[10px] text-gray-400 px-1">+{dayTasks.length - 2} more</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected day panel */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4">
          {selectedDay ? (
            <>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{format(selectedDay, 'EEEE, MMM d')}</h3>
              <p className="text-xs text-gray-400 mb-4">{selectedTasks.length} task{selectedTasks.length !== 1 ? 's' : ''} due</p>
              {selectedTasks.length > 0 ? (
                <div className="space-y-2">
                  {selectedTasks.map(task => (
                    <div key={task._id} className={cn('p-3 rounded-xl border', priorityConfig[task.priority]?.bg, priorityConfig[task.priority]?.border)}>
                      <p className={cn('text-sm font-medium', priorityConfig[task.priority]?.color)}>{task.title}</p>
                      {task.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{task.description}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-gray-400">
                  <CalIcon size={24} className="mx-auto mb-2 opacity-40" />
                  <p className="text-xs">No tasks due</p>
                </div>
              )}
            </>
          ) : (
            <div className="py-12 text-center text-gray-400">
              <CalIcon size={28} className="mx-auto mb-3 opacity-40" />
              <p className="text-sm font-medium text-gray-500">Select a day</p>
              <p className="text-xs mt-1">Click any day to see its tasks</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
