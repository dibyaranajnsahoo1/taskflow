import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import { ThemeProvider } from './context/ThemeContext';
import { PrivateRoute, PublicRoute } from './routes/PrivateRoute';
import { AdminRoute } from './routes/AdminRoute';
import DashboardLayout from './layouts/DashboardLayout';

const Login      = lazy(() => import('./pages/Login'));
const Register   = lazy(() => import('./pages/Register'));
const Dashboard  = lazy(() => import('./pages/Dashboard'));
const Tasks      = lazy(() => import('./pages/Tasks'));
const Kanban     = lazy(() => import('./pages/Kanban'));
const Calendar   = lazy(() => import('./pages/CalendarView'));
const Profile    = lazy(() => import('./pages/Profile'));
const Activity   = lazy(() => import('./pages/Activity'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const NotFound   = lazy(() => import('./pages/NotFound'));

const Loader = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-gray-950">
    <div className="w-7 h-7 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TaskProvider>
          <Toaster position="top-right" toastOptions={{
            duration: 3500,
            style: {
              fontFamily: '"DM Sans", sans-serif', fontSize: '14px',
              borderRadius: '12px', border: '1px solid #e4e8f0',
              boxShadow: '0 4px 16px rgb(0 0 0/.10)', padding: '12px 16px'
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } }
          }} />

          <Suspense fallback={<Loader />}>
            <Routes>
              {/* Public only */}
              <Route element={<PublicRoute />}>
                <Route path="/login"    element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Route>

              {/* Protected */}
              <Route element={<PrivateRoute />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/tasks"     element={<Tasks />} />
                  <Route path="/kanban"    element={<Kanban />} />
                  <Route path="/calendar"  element={<Calendar />} />
                  <Route path="/activity"  element={<Activity />} />
                  <Route path="/profile"   element={<Profile />} />

                  {/* Admin only */}
                  <Route element={<AdminRoute />}>
                    <Route path="/admin" element={<AdminPanel />} />
                  </Route>
                </Route>
              </Route>

              <Route path="/"  element={<Navigate to="/dashboard" replace />} />
              <Route path="*"  element={<NotFound />} />
            </Routes>
          </Suspense>
        </TaskProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
