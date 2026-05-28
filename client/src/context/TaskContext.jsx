import { createContext, useContext, useState, useCallback, useRef } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks]               = useState([]);
  const [stats, setStats]               = useState({ total: 0, completed: 0, pending: 0, inProgress: 0 });
  const [pagination, setPagination]     = useState({ page: 1, pages: 1, total: 0, limit: 10 });
  const [loading, setLoading]           = useState(false);
  const [filters, setFilters]           = useState({ status: '', priority: '', search: '', sortBy: 'createdAt', sortOrder: 'desc' });
  const abortRef = useRef(null);

  const fetchTasks = useCallback(async (params = {}) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    try {
      const query = { ...filters, ...params };
      // Remove empty strings
      Object.keys(query).forEach(k => query[k] === '' && delete query[k]);
      const { data } = await api.get('/tasks', { params: query, signal: abortRef.current.signal });
      setTasks(data.data.tasks);
      setStats(data.data.stats);
      setPagination(data.data.pagination);
    } catch (err) {
      if (err.name !== 'CanceledError') toast.error(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const createTask = async (taskData) => {
    const { data } = await api.post('/tasks', taskData);
    setTasks(prev => [data.data.task, ...prev]);
    setStats(prev => ({ ...prev, total: prev.total + 1, pending: prev.pending + 1 }));
    toast.success('Task created!');
    return data.data.task;
  };

  const updateTask = async (id, updates) => {
    const { data } = await api.put(`/tasks/${id}`, updates);
    setTasks(prev => prev.map(t => t._id === id ? data.data.task : t));
    toast.success('Task updated!');
    return data.data.task;
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    setTasks(prev => prev.filter(t => t._id !== id));
    setStats(prev => ({ ...prev, total: prev.total - 1 }));
    toast.success('Task deleted');
  };

  const updateStatus = async (id, status) => {
    const { data } = await api.patch(`/tasks/${id}/status`, { status });
    setTasks(prev => prev.map(t => t._id === id ? data.data.task : t));
    toast.success(`Marked as ${status}`);
    return data.data.task;
  };

  const bulkDelete = async (ids) => {
    await api.post('/tasks/bulk', { action: 'delete', taskIds: ids });
    setTasks(prev => prev.filter(t => !ids.includes(t._id)));
    toast.success(`${ids.length} task(s) deleted`);
  };

  const bulkUpdateStatus = async (ids, status) => {
    await api.post('/tasks/bulk', { action: 'status', taskIds: ids, status });
    setTasks(prev => prev.map(t => ids.includes(t._id) ? { ...t, status } : t));
    toast.success(`${ids.length} task(s) updated`);
  };

  return (
    <TaskContext.Provider value={{
      tasks, stats, pagination, loading, filters,
      setFilters, fetchTasks, createTask, updateTask,
      deleteTask, updateStatus, bulkDelete, bulkUpdateStatus
    }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
};
