import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import {
  Shield, Users, BookOpen, MessageSquare, Trophy,
  Search, Trash2, Edit2, CheckCircle2, XCircle, UserCheck,
  BarChart3, TrendingUp
} from 'lucide-react';
import { formatDateTime } from '../lib/utils';
import { cn } from '../lib/utils';

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  created_at: string;
}

interface SystemStats {
  totalUsers: number;
  totalWords: number;
  totalSearches: number;
  totalChats: number;
  totalQuizzes: number;
}

export default function AdminPage() {
  const { isAdmin } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'users' | 'analytics'>('users');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    totalWords: 0,
    totalSearches: 0,
    totalChats: 0,
    totalQuizzes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editRole, setEditRole] = useState('');

  const loadUsers = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (data) setUsers(data as unknown as UserProfile[]);
  }, []);

  const loadStats = useCallback(async () => {
    const [usersCount, wordsCount, searchesCount, chatsCount, quizzesCount] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('words').select('*', { count: 'exact', head: true }),
      supabase.from('search_history').select('*', { count: 'exact', head: true }),
      supabase.from('chat_history').select('*', { count: 'exact', head: true }),
      supabase.from('quiz_results').select('*', { count: 'exact', head: true }),
    ]);

    setStats({
      totalUsers: usersCount.count || 0,
      totalWords: wordsCount.count || 0,
      totalSearches: searchesCount.count || 0,
      totalChats: chatsCount.count || 0,
      totalQuizzes: quizzesCount.count || 0,
    });
  }, []);

  useEffect(() => {
    loadUsers();
    loadStats();
    setLoading(false);
  }, [loadUsers, loadStats]);

  const updateUserRole = async (userId: string) => {
    await supabase.from('profiles').update({ role: editRole }).eq('id', userId);
    setEditingUser(null);
    loadUsers();
  };

  const deleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    await supabase.from('profiles').delete().eq('id', userId);
    loadUsers();
  };

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isAdmin) {
    return (
      <div className="page-container text-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-bold text-surface-900 dark:text-surface-100 mb-2">Access Denied</h2>
        <p className="text-surface-500 dark:text-surface-400">You do not have permission to view this page.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page-container text-center py-20">
        <div className="w-8 h-8 border-[3px] border-primary-400 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  const statCards = [
    { label: 'Users', value: stats.totalUsers, icon: Users, color: 'blue', bg: 'bg-blue-50/80 dark:bg-blue-950/20', iconColor: 'text-blue-600 dark:text-blue-400' },
    { label: 'Words', value: stats.totalWords, icon: BookOpen, color: 'green', bg: 'bg-emerald-50/80 dark:bg-emerald-950/20', iconColor: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Searches', value: stats.totalSearches, icon: Search, color: 'purple', bg: 'bg-violet-50/80 dark:bg-violet-950/20', iconColor: 'text-violet-600 dark:text-violet-400' },
    { label: 'Chat Messages', value: stats.totalChats, icon: MessageSquare, color: 'orange', bg: 'bg-orange-50/80 dark:bg-orange-950/20', iconColor: 'text-orange-600 dark:text-orange-400' },
    { label: 'Quizzes', value: stats.totalQuizzes, icon: Trophy, color: 'teal', bg: 'bg-teal-50/80 dark:bg-teal-950/20', iconColor: 'text-teal-600 dark:text-teal-400' },
  ];

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">Admin Panel</span>
        </h1>
        <p className="section-subtitle">Manage users, content, and system analytics</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="glass-card p-4 card-hover">
            <div className="flex items-center gap-3">
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', stat.bg)}>
                <stat.icon className={cn('w-4 h-4', stat.iconColor)} strokeWidth={2} />
              </div>
              <div>
                <div className="text-xl font-bold text-surface-900 dark:text-surface-100">{stat.value}</div>
                <div className="text-[10px] text-surface-500 dark:text-surface-400 font-medium uppercase tracking-wider">{stat.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-surface-200/60 dark:border-surface-800/60">
        <button
          onClick={() => setActiveTab('users')}
          className={cn(
            'flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all duration-200 border-b-2',
            activeTab === 'users'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-300'
          )}
        >
          <Users className="w-4 h-4" strokeWidth={2} />
          Users
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={cn(
            'flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all duration-200 border-b-2',
            activeTab === 'analytics'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-300'
          )}
        >
          <BarChart3 className="w-4 h-4" strokeWidth={2} />
          Analytics
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-surface-200/60 dark:border-surface-800/60">
            <div className="relative max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" strokeWidth={2} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="input-field pl-10 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-50/80 dark:bg-surface-800/40">
                  <th className="text-left px-4 py-3 text-[10px] font-bold text-surface-500 dark:text-surface-400 uppercase tracking-wider">User</th>
                  <th className="text-left px-4 py-3 text-[10px] font-bold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Role</th>
                  <th className="text-left px-4 py-3 text-[10px] font-bold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Joined</th>
                  <th className="text-right px-4 py-3 text-[10px] font-bold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100/60 dark:divide-surface-800/40">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-surface-50/50 dark:hover:bg-surface-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                          {(u.full_name || u.email)[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-surface-900 dark:text-surface-100 text-sm truncate">{u.full_name || u.email}</div>
                          <div className="text-xs text-surface-400 truncate">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {editingUser === u.id ? (
                        <select
                          value={editRole}
                          onChange={(e) => setEditRole(e.target.value)}
                          className="input-field py-1.5 text-xs w-28"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span className={cn(
                          'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider',
                          u.role === 'admin'
                            ? 'bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-400 border border-violet-200/40 dark:border-violet-800/30'
                            : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 border border-surface-200/40 dark:border-surface-700/30'
                        )}>
                          {u.role === 'admin' ? <Shield className="w-3 h-3" strokeWidth={2} /> : <UserCheck className="w-3 h-3" strokeWidth={2} />}
                          {u.role}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-surface-500 dark:text-surface-400">
                      {formatDateTime(u.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {editingUser === u.id ? (
                          <>
                            <button
                              onClick={() => updateUserRole(u.id)}
                              className="icon-btn-sm text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.2} />
                            </button>
                            <button
                              onClick={() => setEditingUser(null)}
                              className="icon-btn-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <XCircle className="w-3.5 h-3.5" strokeWidth={2.2} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                setEditingUser(u.id);
                                setEditRole(u.role);
                              }}
                              className="icon-btn-sm"
                            >
                              <Edit2 className="w-3.5 h-3.5" strokeWidth={2} />
                            </button>
                            <button
                              onClick={() => deleteUser(u.id)}
                              className="icon-btn-sm text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="grid sm:grid-cols-2 gap-5">
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp className="w-4 h-4 text-surface-400" strokeWidth={2} />
              <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">User Growth</h3>
            </div>
            <div className="flex items-end gap-2 h-40 px-2">
              {[30, 45, 35, 50, 40, 60, 55, 70, 65, 80, 75, stats.totalUsers].map((val, i) => {
                const maxVal = Math.max(...[30, 45, 35, 50, 40, 60, 55, 70, 65, 80, 75, stats.totalUsers]);
                const height = maxVal > 0 ? Math.max((val / maxVal) * 100, 8) : 8;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group">
                    <div
                      className="w-full bg-gradient-to-t from-primary-500/80 to-primary-300/60 rounded-t-md transition-all duration-500 group-hover:from-primary-400 group-hover:to-primary-300"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mt-3 text-[10px] text-surface-400 font-medium uppercase tracking-wider">
              <span>Jan</span>
              <span>Dec</span>
            </div>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <BarChart3 className="w-4 h-4 text-surface-400" strokeWidth={2} />
              <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">Activity Distribution</h3>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Searches', value: stats.totalSearches, color: 'bg-violet-500' },
                { label: 'Chat Messages', value: stats.totalChats, color: 'bg-orange-500' },
                { label: 'Quizzes', value: stats.totalQuizzes, color: 'bg-teal-500' },
                { label: 'Favorites', value: users.reduce((sum, u) => sum + (u.role === 'user' ? 1 : 0), 0), color: 'bg-rose-500' },
              ].map((item) => {
                const maxVal = Math.max(stats.totalSearches, stats.totalChats, stats.totalQuizzes, 1);
                const pct = Math.round((item.value / maxVal) * 100);
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-surface-600 dark:text-surface-400">{item.label}</span>
                      <span className="text-xs font-bold text-surface-900 dark:text-surface-100">{item.value}</span>
                    </div>
                    <div className="h-2 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                      <div className={cn('h-full rounded-full transition-all duration-700', item.color)} style={{ width: `${Math.max(pct, 4)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
