import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { User, Mail, Lock, Save, CheckCircle2, Eye, EyeOff, Shield, XCircle } from 'lucide-react';

export default function ProfilePage() {
  const { profile, updateProfile, changePassword } = useAuthStore();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [_currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    const { error: updateError } = await updateProfile({ full_name: fullName });
    if (updateError) {
      setError(updateError);
    } else {
      setMessage('Profile updated successfully');
    }
    setLoading(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    const { error: pwError } = await changePassword(newPassword);
    if (pwError) {
      setError(pwError);
    } else {
      setMessage('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
    setLoading(false);
  };

  return (
    <div className="page-container max-w-2xl">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">Profile</span>
        </h1>
        <p className="section-subtitle">Manage your account settings</p>
      </div>

      {(message || error) && (
        <div className={`mb-6 p-4 rounded-xl text-sm flex items-center gap-2 ${
          message
            ? 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400'
            : 'bg-red-50 dark:bg-red-950/20 border border-red-200/60 dark:border-red-800/40 text-red-600 dark:text-red-400'
        }`}>
          {message ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" strokeWidth={2} /> : <XCircle className="w-4 h-4 flex-shrink-0" strokeWidth={2} />}
          {message || error}
        </div>
      )}

      <div className="space-y-5">
        {/* Profile Info */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary-50/80 dark:bg-primary-950/20 flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600 dark:text-primary-400" strokeWidth={2} />
            </div>
            <h2 className="text-base font-semibold text-surface-900 dark:text-surface-100">Profile Information</h2>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-surface-600 dark:text-surface-400 uppercase tracking-wider mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-surface-400" strokeWidth={2} />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-field pl-11 text-sm"
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-600 dark:text-surface-400 uppercase tracking-wider mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-surface-400" strokeWidth={2} />
                <input
                  type="email"
                  value={profile?.email || ''}
                  disabled
                  className="input-field pl-11 text-sm bg-surface-50/60 dark:bg-surface-800/40 cursor-not-allowed opacity-70"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-600 dark:text-surface-400 uppercase tracking-wider mb-1.5">Role</label>
              <div className="relative">
                <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-surface-400" strokeWidth={2} />
                <input
                  type="text"
                  value={profile?.role || 'user'}
                  disabled
                  className="input-field pl-11 text-sm bg-surface-50/60 dark:bg-surface-800/40 cursor-not-allowed opacity-70 capitalize"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary text-sm"
            >
              <Save className="w-4 h-4" strokeWidth={2} />
              Save Changes
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-secondary-50/80 dark:bg-secondary-950/20 flex items-center justify-center">
              <Lock className="w-5 h-5 text-secondary-600 dark:text-secondary-400" strokeWidth={2} />
            </div>
            <h2 className="text-base font-semibold text-surface-900 dark:text-surface-100">Change Password</h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-surface-600 dark:text-surface-400 uppercase tracking-wider mb-1.5">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-surface-400" strokeWidth={2} />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  className="input-field pl-11 pr-11 text-sm"
                  placeholder="Min 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600 transition-colors"
                >
                  {showNewPassword ? <EyeOff className="w-[18px] h-[18px]" strokeWidth={2} /> : <Eye className="w-[18px] h-[18px]" strokeWidth={2} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-600 dark:text-surface-400 uppercase tracking-wider mb-1.5">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-surface-400" strokeWidth={2} />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="input-field pl-11 text-sm"
                  placeholder="Confirm your new password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-secondary text-sm"
            >
              <Lock className="w-4 h-4" strokeWidth={2} />
              Change Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
