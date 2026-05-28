import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, Clock, TrendingUp, ListTodo, ArrowRight, BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { useAnalytics } from '../hooks/useAnalytics';
import { formatDate, priorityConfig, statusConfig } from '../utils/helpers';
import TaskCard from '../components/tasks/TaskCard';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const StatCard = ({ icon: Icon, label, value, color, sub, delay }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="card p-5 flex items-center gap-4">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon size={20} />
    </div>
    <div>
      <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-xs text-gray-500 font-medium">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </motion.div>
);

const PIE_COLORS = { completed: '#10b981', pending: '#94a3b8', 'in-progress': '#3b6ef5' };

export default function Dashboard() {
  const { user }                        = useAuth();
  const { tasks, stats, fetchTasks, loading } = useTasks();
  const { analytics, loading: aLoading }      = useAnalytics();

  useEffect(() => { fetchTasks({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }); }, []);

  const productivity = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const pieData = (analytics?.statusStats || []).map(s => ({
    name:  statusConfig[s._id]?.label || s._id,
    value: s.count,
    color: PIE_COLORS[s._id] || '#94a3b8'
  }));

  const weeklyData = (analytics?.weeklyData || []).map(d => ({
    date:      formatDate(d._id),
    Created:   d.created,
    Completed: d.completed
  }));

  return (
    <div className="p-5 sm:p-6 max-w-7xl mx-auto space-y-5">

      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">Here's a snapshot of your workspace</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={ListTodo}    label="Total Tasks"   value={stats.total}        color="bg-brand-50 dark:bg-brand-950 text-brand-600"     delay={0}    />
        <StatCard icon={CheckSquare} label="Completed"     value={stats.completed}    color="bg-emerald-50 dark:bg-emerald-950 text-emerald-600" delay={.05}  />
        <StatCard icon={Clock}       label="Pending"       value={stats.pending}      color="bg-amber-50 dark:bg-amber-950 text-amber-600"       delay={.1}   />
        <StatCard icon={TrendingUp}  label="Productivity"  value={`${productivity}%`} color="bg-purple-50 dark:bg-purple-950 text-purple-600"   delay={.15}  />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Weekly area chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2 }}
          className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-sm text-gray-900 dark:text-white">Weekly Activity</h2>
              <p className="text-xs text-gray-400">Created vs completed this week</p>
            </div>
            <BarChart2 size={17} className="text-gray-300" />
          </div>
          {aLoading ? <div className="h-44 skeleton rounded-xl" /> :
            weeklyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={weeklyData}>
                  <defs>
                    <linearGradient id="gC" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#3b6ef5" stopOpacity={.15} />
                      <stop offset="95%" stopColor="#3b6ef5" stopOpacity={0}   />
                    </linearGradient>
                    <linearGradient id="gD" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#10b981" stopOpacity={.15} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}   />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e4e8f0', fontSize: 12 }} />
                  <Area type="monotone" dataKey="Created"   stroke="#3b6ef5" fill="url(#gC)" strokeWidth={2} dot={{ r: 3, fill: '#3b6ef5' }} />
                  <Area type="monotone" dataKey="Completed" stroke="#10b981" fill="url(#gD)" strokeWidth={2} dot={{ r: 3, fill: '#10b981' }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-44 flex items-center justify-center text-sm text-gray-400">No activity data yet — create some tasks!</div>
            )
          }
        </motion.div>

        {/* Donut chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25 }}
          className="card p-5">
          <h2 className="font-semibold text-sm text-gray-900 dark:text-white mb-0.5">Status Breakdown</h2>
          <p className="text-xs text-gray-400 mb-4">Task distribution</p>
          {aLoading ? <div className="h-44 skeleton rounded-xl" /> :
            pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} stroke="none" />)}
                  </Pie>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e4e8f0', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-44 flex items-center justify-center text-sm text-gray-400">No data yet</div>
            )
          }
        </motion.div>
      </div>

      {/* Recent tasks */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 }}
        className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-sm text-gray-900 dark:text-white">Recent Tasks</h2>
          <Link to="/tasks" className="flex items-center gap-1 text-xs text-brand-600 font-semibold hover:underline">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-11 skeleton rounded-xl" />)}</div>
        ) : tasks.length > 0 ? (
          <div className="divide-y divide-surface-100 dark:divide-gray-800">
            {tasks.slice(0, 5).map(t => <TaskCard key={t._id} task={t} compact />)}
          </div>
        ) : (
          <div className="py-10 text-center">
            <CheckSquare size={32} className="text-surface-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-500">No tasks yet</p>
            <Link to="/tasks" className="btn-primary mt-4 inline-flex">Create your first task</Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
