import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Users, CheckSquare, ShieldCheck, Shield, Trash2,
  ChevronDown, Search, X, RefreshCw, Eye
} from 'lucide-react';
import api from '../api/axios';
import { formatRelative, roleConfig, statusConfig, cn } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { useDebounce } from '../hooks/useDebounce';

/* ── Stat card ── */
const StatCard = ({ icon: Icon, label, value, color, delay }) => (
  <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="card p-5 flex items-center gap-4">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon size={20} />
    </div>
    <div>
      <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{value ?? '—'}</p>
      <p className="text-xs text-gray-500 font-medium">{label}</p>
    </div>
  </motion.div>
);

export default function AdminPanel() {
  const [stats,        setStats]        = useState(null);
  const [users,        setUsers]        = useState([]);
  const [pagination,   setPagination]   = useState({ total: 0, page: 1, pages: 1 });
  const [loading,      setLoading]      = useState(true);
  const [refreshing,   setRefreshing]   = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting,     setDeleting]     = useState(false);
  const [search,       setSearch]       = useState('');
  const [roleFilter,   setRoleFilter]   = useState('');
  const [activeTab,    setActiveTab]    = useState('users'); // 'users' | 'tasks'
  const [tasks,        setTasks]        = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const loadStats = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data.data);
    } catch { toast.error('Failed to load stats'); }
  }, []);

  const loadUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (roleFilter)      params.role   = roleFilter;
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.data.users);
      setPagination(data.data.pagination);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [debouncedSearch, roleFilter]);

  const loadTasks = useCallback(async () => {
    setTasksLoading(true);
    try {
      const { data } = await api.get('/admin/tasks', { params: { limit: 20 } });
      setTasks(data.data.tasks);
    } catch { toast.error('Failed to load tasks'); }
    finally { setTasksLoading(false); }
  }, []);

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { loadUsers(1); }, [debouncedSearch, roleFilter]);
  useEffect(() => { if (activeTab === 'tasks') loadTasks(); }, [activeTab]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadStats(), loadUsers(1)]);
    setRefreshing(false);
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role } : u));
      await loadStats();
      toast.success(`Role updated to ${role}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update role'); }
  };

  const handleToggleActive = async (userId) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/status`);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: data.data.isActive } : u));
      toast.success(data.message);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/admin/users/${deleteTarget._id}`);
      setUsers(prev => prev.filter(u => u._id !== deleteTarget._id));
      await loadStats();
      toast.success('User deleted');
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed');
    } finally { setDeleting(false); setDeleteTarget(null); }
  };

  const completedCount = stats?.tasksByStatus?.find(s => s._id === 'completed')?.count || 0;

  return (
    <div className="p-5 sm:p-6 max-w-6xl mx-auto space-y-5">

      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <ShieldCheck size={20} className="text-brand-600" />
            <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
          </div>
          <p className="text-sm text-gray-500">Platform-wide management, user roles and statistics</p>
        </div>
        <button onClick={handleRefresh} disabled={refreshing} className="btn-secondary btn-sm">
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Users}       label="Total Users"   value={stats?.totalUsers}   color="bg-brand-50 dark:bg-brand-950 text-brand-600"     delay={0}   />
        <StatCard icon={ShieldCheck} label="Admins"        value={stats?.totalAdmins}  color="bg-purple-50 dark:bg-purple-950 text-purple-600"   delay={.05} />
        <StatCard icon={CheckSquare} label="Total Tasks"   value={stats?.totalTasks}   color="bg-emerald-50 dark:bg-emerald-950 text-emerald-600" delay={.1}  />
        <StatCard icon={CheckSquare} label="Tasks Done"    value={completedCount}      color="bg-amber-50 dark:bg-amber-950 text-amber-600"      delay={.15} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 dark:bg-gray-800 rounded-xl w-fit">
        {[{ id: 'users', label: 'Users' }, { id: 'tasks', label: 'All Tasks' }].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-5 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === t.id
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-card'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Users tab ── */}
      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 border-b border-surface-100 dark:border-gray-800 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                className="input pl-8 pr-8 py-2 text-xs" placeholder="Search users…" />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                  <X size={13} />
                </button>
              )}
            </div>
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="input w-auto py-2 text-xs">
              <option value="">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <span className="text-xs text-gray-400 ml-auto">{pagination.total} users</span>
          </div>

          {/* Table */}
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(6)].map((_, i) => <div key={i} className="h-12 skeleton rounded-xl" />)}
            </div>
          ) : users.length === 0 ? (
            <EmptyState icon={Users} title="No users found" description="Try adjusting your search or filters" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-50 dark:bg-gray-800/50 border-b border-surface-100 dark:border-gray-800">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">User</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Role</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden sm:table-cell">Tasks</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Status</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Joined</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100 dark:divide-gray-800">
                  {users.map(u => {
                    const roleCfg = roleConfig[u.role] || roleConfig.user;
                    return (
                      <tr key={u._id} className="hover:bg-surface-50 dark:hover:bg-gray-800/30 transition-colors">
                        {/* User info */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={u.name} src={u.avatar} size="sm" />
                            <div>
                              <p className="font-medium text-gray-800 dark:text-gray-100">{u.name}</p>
                              <p className="text-xs text-gray-400">{u.email}</p>
                            </div>
                          </div>
                        </td>

                        {/* Role selector */}
                        <td className="px-5 py-3.5">
                          <div className="relative inline-flex items-center">
                            <select
                              value={u.role}
                              onChange={e => handleRoleChange(u._id, e.target.value)}
                              className={cn('appearance-none pr-5 pl-2 py-1 text-xs font-semibold rounded-full border cursor-pointer focus:outline-none', roleCfg.cls)}
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                            <ChevronDown size={9} className="absolute right-1 pointer-events-none text-gray-400" />
                          </div>
                        </td>

                        {/* Task count */}
                        <td className="px-5 py-3.5 text-sm text-gray-600 dark:text-gray-400 hidden sm:table-cell">
                          {u.taskCount ?? 0}
                        </td>

                        {/* Active status */}
                        <td className="px-5 py-3.5 hidden md:table-cell">
                          <button onClick={() => handleToggleActive(u._id)}
                            className={cn('text-xs font-medium px-2.5 py-1 rounded-full border transition-colors', u.isActive !== false
                              ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-500 border-gray-200 dark:border-gray-700'
                            )}>
                            {u.isActive !== false ? 'Active' : 'Inactive'}
                          </button>
                        </td>

                        {/* Joined */}
                        <td className="px-5 py-3.5 text-xs text-gray-400 hidden lg:table-cell">
                          {formatRelative(u.createdAt)}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-3.5">
                          <button onClick={() => setDeleteTarget(u)}
                            className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-600 transition-colors"
                            title="Delete user">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 p-4 border-t border-surface-100 dark:border-gray-800">
              <button onClick={() => loadUsers(pagination.page - 1)} disabled={pagination.page === 1} className="btn-secondary btn-sm">Prev</button>
              <span className="text-xs text-gray-500">Page {pagination.page} of {pagination.pages}</span>
              <button onClick={() => loadUsers(pagination.page + 1)} disabled={pagination.page === pagination.pages} className="btn-secondary btn-sm">Next</button>
            </div>
          )}
        </motion.div>
      )}

      {/* ── Tasks tab ── */}
      {activeTab === 'tasks' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-surface-100 dark:border-gray-800">
            <h2 className="font-semibold text-sm text-gray-900 dark:text-white">All Platform Tasks</h2>
            <p className="text-xs text-gray-400 mt-0.5">Tasks from all users across the platform</p>
          </div>
          {tasksLoading ? (
            <div className="p-5 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-12 skeleton rounded-xl" />)}</div>
          ) : tasks.length === 0 ? (
            <EmptyState icon={CheckSquare} title="No tasks found" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-50 dark:bg-gray-800/50 border-b border-surface-100 dark:border-gray-800">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">Title</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase hidden sm:table-cell">Owner</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">Status</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase hidden md:table-cell">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100 dark:divide-gray-800">
                  {tasks.map(task => {
                    const sta = statusConfig[task.status] || statusConfig.pending;
                    return (
                      <tr key={task._id} className="hover:bg-surface-50 dark:hover:bg-gray-800/30 transition-colors">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-gray-800 dark:text-gray-100 truncate max-w-[200px]">{task.title}</p>
                        </td>
                        <td className="px-5 py-3.5 hidden sm:table-cell">
                          {task.userId && (
                            <div className="flex items-center gap-2">
                              <Avatar name={task.userId.name} src={task.userId.avatar} size="sm" />
                              <span className="text-xs text-gray-500 truncate max-w-[120px]">{task.userId.name}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge className={sta.cls}>{sta.label}</Badge>
                        </td>
                        <td className="px-5 py-3.5 hidden md:table-cell">
                          <span className="capitalize text-xs text-gray-500">{task.priority}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}

      {/* Confirm delete */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete User"
        message={`Delete "${deleteTarget?.name}"? All their tasks and activity will also be permanently deleted.`}
      />
    </div>
  );
}
