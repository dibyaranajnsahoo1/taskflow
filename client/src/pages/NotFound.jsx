import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Zap } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-surface-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex flex-col items-center justify-center p-8 text-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4 }} className="max-w-sm">
        <div className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-6">
          <Zap size={32} className="text-white" />
        </div>
        <h1 className="font-display text-8xl font-bold text-brand-600 mb-2 select-none">404</h1>
        <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-3">Page not found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm">
          Looks like this page wandered off the kanban board. Let's get you back on track.
        </p>
        <Link to="/dashboard" className="btn-primary">
          <Home size={16} /> Back to Dashboard
        </Link>
      </motion.div>
    </div>
  );
}
