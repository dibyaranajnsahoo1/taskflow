import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, CheckSquare, Columns, Calendar,
  Activity, User, LogOut, Menu, Zap, ChevronDown, Bell, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DarkModeToggle from '../components/ui/DarkModeToggle';
import Avatar from '../components/ui/Avatar';

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tasks',     icon: CheckSquare,     label: 'Tasks'     },
  { to: '/kanban',    icon: Columns,         label: 'Kanban'    },
  { to: '/calendar',  icon: Calendar,        label: 'Calendar'  },
  { to: '/activity',  icon: Activity,        label: 'Activity'  }
];

export default function DashboardLayout() {
  const { user, logout }     = useAuth();
  const navigate             = useNavigate();
  const [sidebar, setSidebar]   = useState(false);
  const [dropdown, setDropdown] = useState(false);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-surface-200 dark:border-gray-800 flex-shrink-0">
        <div className="w-8 h-8 bg-brand-600 rounded-xl flex items-center justify-center shadow-sm">
          <Zap size={16} className="text-white" />
        </div>
        <span className="font-display font-bold text-lg text-gray-900 dark:text-white">TaskFlow</span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto scrollbar-none">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} onClick={() => setSidebar(false)}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Icon size={17} /><span>{label}</span>
          </NavLink>
        ))}

        {/* Admin link — only shown to admins */}
        {user?.role === 'admin' && (
          <div className="pt-2 mt-2 border-t border-surface-200 dark:border-gray-800">
            <p className="px-3 mb-1 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Admin</p>
            <NavLink to="/admin" onClick={() => setSidebar(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''} text-brand-600 dark:text-brand-400`}>
              <ShieldCheck size={17} /><span>Admin Panel</span>
            </NavLink>
          </div>
        )}
      </nav>

      {/* Bottom: profile + logout */}
      <div className="p-3 border-t border-surface-200 dark:border-gray-800 flex-shrink-0 space-y-0.5">
        <NavLink to="/profile" onClick={() => setSidebar(false)}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <User size={17} /><span>Profile</span>
        </NavLink>
        <button onClick={handleLogout}
          className="sidebar-link text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600">
          <LogOut size={17} /><span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-surface-50 dark:bg-gray-950">

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-white dark:bg-gray-900 border-r border-surface-200 dark:border-gray-800 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebar && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setSidebar(false)} />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-900 border-r border-surface-200 dark:border-gray-800 z-50 lg:hidden">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top navbar */}
        <header className="h-14 flex-shrink-0 bg-white dark:bg-gray-900 border-b border-surface-200 dark:border-gray-800 px-4 flex items-center gap-3">
          <button className="lg:hidden p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-gray-800 text-gray-500"
            onClick={() => setSidebar(true)}>
            <Menu size={20} />
          </button>

          {/* Mobile logo */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-display font-bold text-gray-900 dark:text-white">TaskFlow</span>
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-1">
            <DarkModeToggle />

            {/* Notification bell */}
            <button className="relative p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
            </button>

            {/* Profile dropdown */}
            <div className="relative">
              <button onClick={() => setDropdown(v => !v)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-surface-100 dark:hover:bg-gray-800 transition-colors">
                <Avatar name={user?.name} src={user?.avatar} size="sm" />
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-gray-700 dark:text-gray-200 max-w-[100px] truncate leading-tight">{user?.name}</p>
                  <p className="text-[10px] text-gray-400 capitalize leading-tight">{user?.role}</p>
                </div>
                <ChevronDown size={13} className="text-gray-400" />
              </button>

              <AnimatePresence>
                {dropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: .97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: .97 }}
                    transition={{ duration: .15 }}
                    className="absolute right-0 top-full mt-2 w-48 card dark:bg-gray-900 dark:border-gray-800 shadow-modal z-50 py-1 overflow-hidden"
                    onMouseLeave={() => setDropdown(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-surface-100 dark:border-gray-800">
                      <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{user?.name}</p>
                      <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                      <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize
                        ${user?.role === 'admin'
                          ? 'bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border-brand-200 dark:border-brand-800'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                        }`}>
                        {user?.role === 'admin' ? '🛡 Admin' : '👤 User'}
                      </span>
                    </div>
                    <button onClick={() => { navigate('/profile'); setDropdown(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-surface-50 dark:hover:bg-gray-800">
                      <User size={14} /> Profile Settings
                    </button>
                    {user?.role === 'admin' && (
                      <button onClick={() => { navigate('/admin'); setDropdown(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950">
                        <ShieldCheck size={14} /> Admin Panel
                      </button>
                    )}
                    <div className="border-t border-surface-100 dark:border-gray-800 mt-1 pt-1">
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950">
                        <LogOut size={14} /> Log out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <motion.div key={location.pathname}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .18 }}
            className="h-full">
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
