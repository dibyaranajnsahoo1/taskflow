import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity as ActivityIcon, CheckCircle2, Plus, Trash2, Edit2, LogIn, UserPlus, RefreshCw } from 'lucide-react';
import { formatRelative } from '../utils/helpers';
import api from '../api/axios';

const ACTION_CONFIG = {
  created:        { icon: Plus,         color: 'bg-brand-100 text-brand-600'    },
  updated:        { icon: Edit2,        color: 'bg-amber-100 text-amber-600'    },
  deleted:        { icon: Trash2,       color: 'bg-red-100 text-red-500'        },
  completed:      { icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-600' },
  status_changed: { icon: RefreshCw,   color: 'bg-purple-100 text-purple-600'  },
  login:          { icon: LogIn,        color: 'bg-gray-100 text-gray-500'      },
  registered:     { icon: UserPlus,     color: 'bg-green-100 text-green-600'    }
};

export default function Activity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [pages, setPages]           = useState(1);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/users/activity', { params: { page: p, limit: 20 } });
      setActivities(prev => p === 1 ? data.data.activities : [...prev, ...data.data.activities]);
      setPages(data.data.pagination.pages);
      setPage(p);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); }, []);

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Activity Log</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your recent actions and events</p>
      </div>

      <div className="card overflow-hidden">
        {loading && activities.length === 0 ? (
          <div className="p-6 space-y-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 skeleton rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 skeleton rounded w-3/4" />
                  <div className="h-3 skeleton rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="py-20 text-center">
            <ActivityIcon size={36} className="text-surface-300 mx-auto mb-3" />
            <p className="font-medium text-gray-500">No activity yet</p>
            <p className="text-sm text-gray-400 mt-1">Your actions will appear here</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-100">
            {activities.map((activity, i) => {
              const cfg = ACTION_CONFIG[activity.action] || ACTION_CONFIG.updated;
              const Icon = cfg.icon;
              return (
                <motion.div
                  key={activity._id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-50 transition-colors"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
                    <Icon size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 truncate">{activity.description}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatRelative(activity.createdAt)}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {page < pages && (
          <div className="p-4 border-t border-surface-100 text-center">
            <button onClick={() => load(page + 1)} disabled={loading} className="btn-secondary btn-sm">
              {loading ? 'Loading…' : 'Load more'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
