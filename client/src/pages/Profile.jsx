import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { User, Lock, Save, ShieldCheck, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileSchema, passwordSchema } from '../utils/validations';
import { roleConfig, formatRelative } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import api from '../api/axios';
import toast from 'react-hot-toast';

const TAB = [
  { id: 'profile',  label: 'Profile',  Icon: User },
  { id: 'password', label: 'Password', Icon: Lock  }
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab]        = useState('profile');

  const pf = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '', avatar: user?.avatar || '' }
  });

  const pw = useForm({ resolver: zodResolver(passwordSchema) });

  const saveProfile = async (data) => {
    try {
      const { data: res } = await api.put('/users/profile', data);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  const changePassword = async (data) => {
    try {
      await api.put('/users/password', data);
      toast.success('Password changed successfully!');
      pw.reset();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
  };

  const roleCfg = roleConfig[user?.role] || roleConfig.user;

  return (
    <div className="p-5 sm:p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Profile Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your account details and security</p>
      </div>

      {/* Profile card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-6 mb-4">
        <div className="flex items-center gap-5">
          <Avatar name={user?.name} src={user?.avatar} size="lg" />
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-lg text-gray-900 dark:text-white truncate">{user?.name}</p>
            <p className="text-sm text-gray-500 truncate">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {/* Role badge — prominently shown */}
              <Badge className={roleCfg.cls}>
                {user?.role === 'admin'
                  ? <><ShieldCheck size={11} /> Admin</>
                  : <><Shield size={11} /> User</>
                }
              </Badge>
              <span className="text-xs text-gray-400">
                Joined {formatRelative(user?.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Role explanation */}
        <div className={`mt-4 p-3 rounded-xl border text-xs ${user?.role === 'admin'
          ? 'bg-brand-50 dark:bg-brand-950 border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300'
          : 'bg-surface-50 dark:bg-gray-800 border-surface-200 dark:border-gray-700 text-gray-500'}`}
        >
          {user?.role === 'admin'
            ? '🛡 You have admin privileges. You can manage all users, view platform statistics, and change user roles from the Admin Panel.'
            : '👤 You have standard user access. You can manage your own tasks and profile.'}
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 dark:bg-gray-800 rounded-xl mb-4">
        {TAB.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${
              tab === id
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-card'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {tab === 'profile' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6">
          <form onSubmit={pf.handleSubmit(saveProfile)} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input {...pf.register('name')} className={`input ${pf.formState.errors.name ? 'input-error' : ''}`} placeholder="Your name" />
              {pf.formState.errors.name && <p className="mt-1.5 text-xs text-red-500">{pf.formState.errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Avatar URL</label>
              <input {...pf.register('avatar')} className="input" placeholder="https://example.com/photo.jpg" />
              {pf.formState.errors.avatar && <p className="mt-1.5 text-xs text-red-500">{pf.formState.errors.avatar.message}</p>}
              <p className="mt-1.5 text-xs text-gray-400">Paste a public image URL to set your avatar</p>
            </div>
            <div>
              <label className="label">Email Address</label>
              <input value={user?.email} disabled className="input opacity-60" />
              <p className="mt-1.5 text-xs text-gray-400">Email address cannot be changed</p>
            </div>
            <div>
              <label className="label">Role</label>
              <input value={user?.role === 'admin' ? '🛡 Admin' : '👤 User'} disabled className="input opacity-60" />
              <p className="mt-1.5 text-xs text-gray-400">Role is managed by administrators</p>
            </div>
            <div className="flex justify-end pt-1">
              <button type="submit" disabled={pf.formState.isSubmitting} className="btn-primary">
                {pf.formState.isSubmitting ? <Spinner size="sm" className="border-white border-t-transparent" /> : <><Save size={15} /> Save Changes</>}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Password tab */}
      {tab === 'password' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6">
          <form onSubmit={pw.handleSubmit(changePassword)} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input {...pw.register('currentPassword')} type="password"
                className={`input ${pw.formState.errors.currentPassword ? 'input-error' : ''}`} placeholder="••••••••" />
              {pw.formState.errors.currentPassword && <p className="mt-1.5 text-xs text-red-500">{pw.formState.errors.currentPassword.message}</p>}
            </div>
            <div>
              <label className="label">New Password</label>
              <input {...pw.register('newPassword')} type="password"
                className={`input ${pw.formState.errors.newPassword ? 'input-error' : ''}`} placeholder="Minimum 6 characters" />
              {pw.formState.errors.newPassword && <p className="mt-1.5 text-xs text-red-500">{pw.formState.errors.newPassword.message}</p>}
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input {...pw.register('confirmPassword')} type="password"
                className={`input ${pw.formState.errors.confirmPassword ? 'input-error' : ''}`} placeholder="Repeat new password" />
              {pw.formState.errors.confirmPassword && <p className="mt-1.5 text-xs text-red-500">{pw.formState.errors.confirmPassword.message}</p>}
            </div>
            <div className="flex justify-end pt-1">
              <button type="submit" disabled={pw.formState.isSubmitting} className="btn-primary">
                {pw.formState.isSubmitting ? <Spinner size="sm" className="border-white border-t-transparent" /> : <><Lock size={15} /> Change Password</>}
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
}
