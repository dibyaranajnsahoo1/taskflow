import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Trash2, CheckSquare, SlidersHorizontal, X } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { useDebounce } from '../hooks/useDebounce';
import TaskCard from '../components/tasks/TaskCard';
import TaskModal from '../components/tasks/TaskModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';

const STATUS_OPTIONS   = [{ v: '', l: 'All Status' }, { v: 'pending', l: 'Pending' }, { v: 'in-progress', l: 'In Progress' }, { v: 'completed', l: 'Completed' }];
const PRIORITY_OPTIONS = [{ v: '', l: 'All Priority' }, { v: 'high', l: 'High' }, { v: 'medium', l: 'Medium' }, { v: 'low', l: 'Low' }];
const SORT_OPTIONS     = [{ v: 'createdAt', l: 'Date Created' }, { v: 'dueDate', l: 'Due Date' }, { v: 'priority', l: 'Priority' }, { v: 'title', l: 'Title' }];

export default function Tasks() {
  const { tasks, pagination, loading, filters, setFilters, fetchTasks, bulkDelete, bulkUpdateStatus } = useTasks();

  const [modalOpen, setModalOpen]     = useState(false);
  const [editTask, setEditTask]       = useState(null);
  const [selected, setSelected]       = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [confirmDel, setConfirmDel]   = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 400);

  useEffect(() => {
    setFilters(f => ({ ...f, search: debouncedSearch, page: 1 }));
  }, [debouncedSearch]);

  useEffect(() => {
    fetchTasks({ page: filters.page });
  }, [filters]);

  const toggleSelect = (id) =>
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const selectAll = () =>
    setSelected(selected.length === tasks.length ? [] : tasks.map(t => t._id));

  const handleBulkDelete = async () => {
    await bulkDelete(selected);
    setSelected([]);
    setConfirmDel(false);
  };

  const handleBulkComplete = async () => {
    await bulkUpdateStatus(selected, 'completed');
    setSelected([]);
  };

  const handleEdit = (task) => { setEditTask(task); setModalOpen(true); };

  const clearFilters = () => {
    setFilters({ status: '', priority: '', search: '', sortBy: 'createdAt', sortOrder: 'desc' });
    setSearchInput('');
  };

  const hasActiveFilters = filters.status || filters.priority || filters.search;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Tasks</h1>
          <p className="text-sm text-gray-500 mt-0.5">{pagination.total} task{pagination.total !== 1 ? 's' : ''} total</p>
        </div>
        <button onClick={() => { setEditTask(null); setModalOpen(true); }} className="btn-primary">
          <Plus size={16} /> New Task
        </button>
      </div>

      {/* Search + Filters */}
      <div className="space-y-3 mb-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              className="input pl-9 pr-4"
              placeholder="Search tasks…"
            />
            {searchInput && (
              <button onClick={() => setSearchInput('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                <X size={14} />
              </button>
            )}
          </div>
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`btn-secondary gap-2 ${filtersOpen || hasActiveFilters ? 'bg-brand-50 border-brand-200 text-brand-700' : ''}`}
          >
            <SlidersHorizontal size={15} /> Filters
            {hasActiveFilters && <span className="w-1.5 h-1.5 bg-brand-500 rounded-full" />}
          </button>
        </div>

        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="card p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="label">Status</label>
                  <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))} className="input">
                    {STATUS_OPTIONS.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))} className="input">
                    {PRIORITY_OPTIONS.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Sort By</label>
                  <select value={filters.sortBy} onChange={e => setFilters(f => ({ ...f, sortBy: e.target.value }))} className="input">
                    {SORT_OPTIONS.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Order</label>
                  <select value={filters.sortOrder} onChange={e => setFilters(f => ({ ...f, sortOrder: e.target.value }))} className="input">
                    <option value="desc">Newest First</option>
                    <option value="asc">Oldest First</option>
                  </select>
                </div>
                {hasActiveFilters && (
                  <div className="col-span-full">
                    <button onClick={clearFilters} className="btn-ghost text-xs text-gray-500">
                      <X size={12} /> Clear all filters
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bulk actions bar */}
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 p-3 mb-4 bg-brand-50 border border-brand-200 rounded-xl"
          >
            <span className="text-sm font-semibold text-brand-700">{selected.length} selected</span>
            <div className="flex gap-2 ml-auto">
              <button onClick={handleBulkComplete} className="btn-sm bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100">
                <CheckSquare size={13} /> Mark Done
              </button>
              <button onClick={() => setConfirmDel(true)} className="btn-sm bg-red-50 text-red-600 border border-red-200 hover:bg-red-100">
                <Trash2 size={13} /> Delete
              </button>
              <button onClick={() => setSelected([])} className="btn-ghost btn-sm text-gray-500">
                <X size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Select all row */}
      {tasks.length > 0 && (
        <div className="flex items-center gap-2 mb-2 px-1">
          <input type="checkbox" checked={selected.length === tasks.length && tasks.length > 0}
            onChange={selectAll}
            className="w-4 h-4 rounded border-surface-300 text-brand-600 focus:ring-brand-400"
          />
          <span className="text-xs text-gray-400 select-none">Select all</span>
        </div>
      )}

      {/* Task list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-24 skeleton rounded-xl" />)}
        </div>
      ) : tasks.length > 0 ? (
        <AnimatePresence mode="popLayout">
          <div className="space-y-2">
            {tasks.map(task => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={handleEdit}
                selected={selected.includes(task._id)}
                onSelect={toggleSelect}
              />
            ))}
          </div>
        </AnimatePresence>
      ) : (
        <div className="py-20 text-center">
          <div className="w-16 h-16 bg-surface-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Filter size={28} className="text-surface-300" />
          </div>
          <p className="font-semibold text-gray-600">{hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}</p>
          <p className="text-sm text-gray-400 mt-1">{hasActiveFilters ? 'Try clearing filters' : 'Create your first task to get started'}</p>
          {hasActiveFilters
            ? <button onClick={clearFilters} className="btn-secondary mt-4">Clear filters</button>
            : <button onClick={() => setModalOpen(true)} className="btn-primary mt-4"><Plus size={15} /> Create task</button>
          }
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
            disabled={pagination.page === 1}
            className="btn-secondary btn-sm"
          >Prev</button>
          <span className="text-sm text-gray-500">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
            disabled={pagination.page === pagination.pages}
            className="btn-secondary btn-sm"
          >Next</button>
        </div>
      )}

      {/* Modals */}
      <TaskModal open={modalOpen} onClose={() => { setModalOpen(false); setEditTask(null); }} task={editTask} />
      <ConfirmDialog
        open={confirmDel}
        onClose={() => setConfirmDel(false)}
        onConfirm={handleBulkDelete}
        title="Delete Tasks"
        message={`Are you sure you want to delete ${selected.length} task(s)? This action cannot be undone.`}
      />
    </div>
  );
}
