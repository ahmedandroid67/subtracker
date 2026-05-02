import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import Header from '../components/Header';
import {
    Users,
    CreditCard,
    BarChart3,
    PieChart,
    TrendingUp,
    Search,
    ChevronRight,
    ArrowUpRight,
    Shield,
    Calendar,
    DollarSign,
    Box,
    Loader,
    X,
    Ban,
    Trash2,
    Edit2
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, PieChart as RePieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useTranslation } from 'react-i18next';

const AdminDashboard: React.FC = () => {
    const { t } = useTranslation();
    const [stats, setStats] = useState<any>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [growthData, setGrowthData] = useState<any[]>([]);
    const [trends, setTrends] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<any>(null);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        setLoading(true);
        try {
            const [statsRes, usersRes, categoriesRes, growthRes, trendsRes] = await Promise.all([
                adminAPI.getStatistics(),
                adminAPI.getUsers(),
                adminAPI.getCategories(),
                adminAPI.getUserGrowth(),
                adminAPI.getSubscriptionTrends()
            ]);

            setStats(statsRes);
            setUsers(usersRes);
            setCategories(categoriesRes);
            setGrowthData(growthRes);
            setTrends(trendsRes);
        } catch (error) {
            console.error('Error fetching admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewUserDetails = async (userId: string) => {
        try {
            const details = await adminAPI.getUserDetails(userId);
            setSelectedUser(details);
        } catch (error) {
            console.error('Error fetching user details:', error);
        }
    };

    const handleToggleBlock = async (userId: string) => {
        try {
            await adminAPI.toggleBlockUser(userId);
            await fetchAdminData(); // Refresh list
        } catch (error) {
            alert('Failed to update user status');
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
        try {
            await adminAPI.deleteUser(userId);
            await fetchAdminData(); // Refresh list
        } catch (error) {
            alert('Failed to delete user');
        }
    };

    const handleEditUser = async (user: any) => {
        const newName = window.prompt('Enter new name for user:', user.name || '');
        if (newName === null) return;

        try {
            await adminAPI.updateUser(user.id, { name: newName });
            await fetchAdminData(); // Refresh list
        } catch (error) {
            alert('Failed to update user');
        }
    };

    const handleChangeTier = async (userId: string, newTier: string) => {
        try {
            await adminAPI.updateUserTier(userId, newTier);
            await fetchAdminData(); // Refresh list
            alert(`User tier updated to ${newTier} successfully!`);
        } catch (error) {
            console.error('Error updating tier:', error);
            alert('Failed to update user tier');
        }
    };

    const PAGE_SIZE = 10;
    const [currentPage, setCurrentPage] = useState(1);

    const filteredUsers = users.filter(u =>
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.name && u.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
    const pagedUsers = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
                <Loader className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
            <Header onAddClick={() => { }} />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Admin Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{t('admin.title')}</h1>
                            <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full border border-primary/20 flex items-center gap-1">
                                <Shield className="w-3 h-3" /> {t('admin.super_admin')}
                            </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">{t('admin.desc')}</p>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm text-slate-600 dark:text-slate-300">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm font-semibold">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                    <StatCard
                        title={t('admin.total_users')}
                        value={stats?.total_users}
                        icon={Users}
                        trend={stats?.new_users_month}
                        trendLabel={t('admin.new_users_month')}
                    />
                    <StatCard
                        title={t('admin.active_subs')}
                        value={stats?.active_subscriptions}
                        icon={CreditCard}
                    />
                    <StatCard
                        title={t('admin.total_value')}
                        value={`$${stats?.total_revenue?.toLocaleString()}`}
                        icon={DollarSign}
                    />
                    <StatCard
                        title={t('admin.new_users_month')}
                        value={stats?.new_users_month}
                        icon={TrendingUp}
                        color="green"
                    />
                    <StatCard
                        title={t('admin.avg_subs_user')}
                        value={stats?.avg_subscriptions_per_user}
                        icon={Box}
                    />
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    {/* User Growth */}
                    <div className="card">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                            <TrendingUp className="w-5 h-5 text-primary" /> {t('admin.user_growth')}
                        </h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={growthData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '12px', color: '#fff' }}
                                        itemStyle={{ color: '#E2E8F0' }}
                                    />
                                    <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Category Distribution */}
                    <div className="card">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                            <PieChart className="w-5 h-5 text-primary" /> {t('admin.subs_by_category')}
                        </h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <RePieChart>
                                    <Pie
                                        data={categories}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="subscription_count"
                                        nameKey="category"
                                    >
                                        {categories.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend verticalAlign="bottom" height={36} />
                                </RePieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Popular Services */}
                    <div className="card">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                            <BarChart3 className="w-5 h-5 text-primary" /> {t('admin.popular_services')}
                        </h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={trends} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E2E8F0" />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} width={100} />
                                    <Tooltip cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }} />
                                    <Bar dataKey="user_count" name={t('admin.total_users')} fill="#6366f1" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Revenue Contribution */}
                    <div className="card">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                            <DollarSign className="w-5 h-5 text-primary" /> {t('admin.revenue_by_service')}
                        </h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={trends}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                                    <Tooltip />
                                    <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Users Table */}
                <div className="card overflow-hidden">
                    <div className="p-6 border-b border-slate-200 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('admin.all_platform_users')}</h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder={t('admin.search_users')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm w-full md:w-[300px]"
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">{t('admin.email')}</th>
                                    <th className="px-6 py-4">{t('admin.status')}</th>
                                    <th className="px-6 py-4">Tier</th>
                                    <th className="px-6 py-4">{t('stats.monthly_spending')}</th>
                                    <th className="px-6 py-4">{t('common.subscriptions')}</th>
                                    <th className="px-6 py-4">{t('admin.joined')}</th>
                                    <th className="px-6 py-4 text-right"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                                {pagedUsers.map((u) => (
                                    <tr key={u.id} className={`hover:bg-slate-50 dark:hover:bg-white/5 transition-colors ${u.is_blocked ? 'bg-red-50/30 dark:bg-red-900/10' : ''}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${u.is_blocked ? 'bg-red-100 text-red-600' : 'bg-primary/10 text-primary'}`}>
                                                    {(u.name || u.email).charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-slate-900 dark:text-white">{u.name || 'Anonymous'}</div>
                                                    <div className="text-xs text-slate-500">{u.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                {u.is_admin && (
                                                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded-full text-[10px] uppercase font-black tracking-tighter">Admin</span>
                                                )}
                                                {u.is_blocked ? (
                                                    <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded-full text-[10px] uppercase font-black tracking-tighter">Blocked</span>
                                                ) : (
                                                    <span className="px-2 py-0.5 bg-green-100 text-green-600 rounded-full text-[10px] uppercase font-black tracking-tighter">Active</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={u.tier || 'BASIC'}
                                                onChange={(e) => handleChangeTier(u.id, e.target.value)}
                                                className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                                            >
                                                <option value="BASIC">📦 BASIC</option>
                                                <option value="PRO">⚡ PRO</option>
                                                <option value="FAMILY">👨‍👩‍👧‍👦 FAMILY</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                                                ${u.total_spending?.toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold font-mono">
                                                {u.subscription_count}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {new Date(u.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => handleEditUser(u)}
                                                    className="p-1.5 text-slate-400 hover:text-primary transition-colors hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg"
                                                    title="Edit User"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleToggleBlock(u.id)}
                                                    className={`p-1.5 transition-colors rounded-lg ${u.is_blocked ? 'text-green-500 hover:bg-green-50' : 'text-amber-500 hover:bg-amber-50'}`}
                                                    title={u.is_blocked ? 'Unblock User' : 'Block User'}
                                                >
                                                    <Ban className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(u.id)}
                                                    className="p-1.5 text-slate-400 hover:text-red-500 transition-colors hover:bg-red-50 rounded-lg"
                                                    title="Delete User"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                                <div className="w-px h-4 bg-slate-200 dark:bg-white/10 mx-1" />
                                                <button
                                                    onClick={() => handleViewUserDetails(u.id)}
                                                    className="p-1.5 text-slate-400 hover:text-primary transition-colors hover:bg-primary/5 rounded-lg"
                                                    title="View Subscriptions"
                                                >
                                                    <ChevronRight className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="px-6 py-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredUsers.length)} of {filteredUsers.length} users
                            </p>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-primary/10 hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    ← Prev
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setCurrentPage(p)}
                                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${p === currentPage ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 hover:bg-primary/10 hover:text-primary'}`}
                                    >
                                        {p}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-primary/10 hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    Next →
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* User Details Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                                    {selectedUser.user.email.charAt(0).toUpperCase()}
                                </div>
                                <h2 className="text-xl font-bold">{selectedUser.user.name || selectedUser.user.email} - {t('common.subscriptions')}</h2>
                            </div>
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {selectedUser.subscriptions.map((sub: any) => (
                                    <div key={sub.id} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="text-2xl">{sub.logo}</span>
                                            <span className="font-bold">{sub.service_name}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">{t('common.cost')}:</span>
                                            <span className="font-bold">${sub.cost} {sub.currency}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">{t('common.frequency')}:</span>
                                            <span>{sub.billing_cycle}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">{t('admin.status')}:</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${sub.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                                }`}>
                                                {t(`common.${sub.status}`)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                {selectedUser.subscriptions.length === 0 && (
                                    <div className="col-span-full py-12 text-center text-slate-500 italic">{t('admin.no_subs_found')}</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

interface StatCardProps {
    title: string;
    value: string | number;
    icon: any;
    trend?: number;
    trendLabel?: string;
    color?: 'primary' | 'green';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, trend, trendLabel, color = 'primary' }) => (
    <div className="card !p-5">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-2 rounded-xl ${color === 'primary' ? 'bg-primary/10 text-primary' : 'bg-green-500/10 text-green-500'}`}>
                <Icon size={20} />
            </div>
            {trend !== undefined && (
                <div className="flex items-center gap-1 text-[10px] font-bold text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded-full uppercase tracking-tight">
                    <ArrowUpRight size={10} /> +{trend}
                </div>
            )}
        </div>
        <div className="text-2xl font-black text-slate-900 dark:text-white mb-1">{value}</div>
        <div className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 uppercase tracking-wider">
            {title} {trendLabel && <span className="lowercase font-medium opacity-60">({trendLabel})</span>}
        </div>
    </div>
);

export default AdminDashboard;
