import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscriptionsAPI, analyticsAPI, categoriesAPI } from '../services/api';
import type { Subscription, MonthlyTotal, Category } from '../types';
import Header from '../components/Header';
import StatsCards from '../components/StatsCards';
import UpcomingPayments from '../components/UpcomingPayments';
import SubscriptionGrid from '../components/SubscriptionGrid';
import AddSubscriptionModal from '../components/AddSubscriptionModal';
import SpendingByCategory from '../components/SpendingByCategory';
import SpendingTrends from '../components/SpendingTrends';
import FilterControls from '../components/FilterControls';
import PaymentExpiryAlert from '../components/PaymentExpiryAlert';
import UpgradeModal from '../components/UpgradeModal';
import { Loader, AlertCircle, Zap, LayoutGrid, History, RotateCcw, ChevronDown, ChevronUp, Calendar, Clock, TrendingUp, DollarSign } from 'lucide-react';
import { formatDate } from '../utils/dateUtils';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [upcomingSubscriptions, setUpcomingSubscriptions] = useState<Subscription[]>([]);
    const [monthlyTotal, setMonthlyTotal] = useState<MonthlyTotal | null>(null);
    const [userCategories, setUserCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);

    // History section
    const [showHistory, setShowHistory] = useState(false);
    const [cancelledSubs, setCancelledSubs] = useState<Subscription[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [restoringId, setRestoringId] = useState<string | null>(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('name-asc');
    const [showTrialsOnly, setShowTrialsOnly] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [subs, upcoming, total, categories] = await Promise.all([
                subscriptionsAPI.getAll(),
                subscriptionsAPI.getUpcoming(),
                analyticsAPI.getMonthlyTotal(),
                categoriesAPI.getAll(),
            ]);
            setSubscriptions(subs);
            setUpcomingSubscriptions(upcoming);
            setMonthlyTotal(total);
            setUserCategories(categories);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async () => {
        setLoadingHistory(true);
        try {
            const cancelled = await subscriptionsAPI.getCancelled();
            setCancelledSubs(cancelled);
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoadingHistory(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleToggleHistory = () => {
        const next = !showHistory;
        setShowHistory(next);
        if (next && cancelledSubs.length === 0) {
            fetchHistory();
        }
    };

    const handleRestoreSubscription = async (id: string) => {
        setRestoringId(id);
        try {
            await subscriptionsAPI.restore(id);
            await Promise.all([fetchData(), fetchHistory()]);
        } catch (error) {
            console.error('Error restoring subscription:', error);
        } finally {
            setRestoringId(null);
        }
    };

    const handleAddSubscription = () => { setShowAddModal(false); fetchData(); };

    const handleDeleteSubscription = async (id: string) => {
        if (window.confirm('Are you sure you want to cancel this subscription?')) {
            try {
                await subscriptionsAPI.delete(id);
                fetchData();
                if (showHistory) fetchHistory();
            } catch (error) {
                console.error('Error deleting subscription:', error);
            }
        }
    };

    const filteredSubscriptions = useMemo(() => {
        let filtered = [...subscriptions];
        if (searchQuery) filtered = filtered.filter(sub => sub.service_name.toLowerCase().includes(searchQuery.toLowerCase()));
        if (selectedCategory !== 'all') filtered = filtered.filter(sub => sub.category === selectedCategory);
        if (showTrialsOnly) filtered = filtered.filter(sub => sub.is_trial);
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'name-asc': return a.service_name.localeCompare(b.service_name);
                case 'cost-asc': return a.cost - b.cost;
                case 'cost-desc': return b.cost - a.cost;
                case 'date-asc': return new Date(a.next_billing_date).getTime() - new Date(b.next_billing_date).getTime();
                default: return 0;
            }
        });
        return filtered;
    }, [subscriptions, searchQuery, selectedCategory, sortBy, showTrialsOnly]);

    const hasActiveFilters = searchQuery !== '' || selectedCategory !== 'all' || showTrialsOnly;

    const handleClearFilters = () => {
        setSearchQuery('');
        setSelectedCategory('all');
        setSortBy('name-asc');
        setShowTrialsOnly(false);
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader className="w-8 h-8 text-primary animate-spin" />
                    <p className="text-sm text-muted-foreground font-medium">Loading your dashboard…</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Ambient background blobs */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/4 rounded-full blur-[100px]" />
            </div>

            <Header onAddClick={() => setShowAddModal(true)} />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">

                {/* Greeting */}
                <div>
                    <h1 className="text-2xl font-bold text-foreground">
                        {getGreeting()}{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋
                    </h1>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Here's your subscription overview for today.
                    </p>
                </div>

                {/* Alerts */}
                <PaymentExpiryAlert />

                {/* Trial / Tier Banners */}
                {user?.is_trial_active && (
                    <div className="rounded-2xl p-4 flex items-center justify-between border gap-4"
                        style={{ background: 'linear-gradient(135deg, hsl(262 80% 55% / 0.07), hsl(314 70% 58% / 0.05))', borderColor: 'hsl(262 80% 55% / 0.2)' }}>
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/15 rounded-xl flex-shrink-0">
                                <Zap className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-foreground">PRO Trial Active</h3>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Your trial ends on {new Date(user.trial_ends_at!).toLocaleDateString()}. Keep PRO features for just $2.99/month.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowUpgradeModal(true)}
                            className="bg-primary hover:brightness-110 text-primary-foreground px-4 py-2 rounded-xl font-semibold text-xs transition-all shadow-md shadow-primary/25 flex-shrink-0"
                        >
                            Upgrade Now
                        </button>
                    </div>
                )}

                {user?.effective_tier === 'BASIC' && !user?.is_trial_active && subscriptions.length >= 3 && (
                    <div className="rounded-2xl p-4 flex items-center justify-between border border-border/60 bg-card gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-orange-500/10 rounded-xl flex-shrink-0">
                                <AlertCircle className="w-4 h-4 text-orange-500" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-foreground">Approaching Limit</h3>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    You're using {subscriptions.length}/4 subscriptions. Upgrade to PRO for unlimited tracking.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowUpgradeModal(true)}
                            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl font-semibold text-xs transition-all flex-shrink-0"
                        >
                            View Plans
                        </button>
                    </div>
                )}

                {/* Stats Row */}
                <StatsCards
                    monthlyTotal={monthlyTotal?.total || 0}
                    currency={user?.home_currency || 'USD'}
                    activeCount={subscriptions.filter(s => s.status === 'active').length}
                    upcomingCount={upcomingSubscriptions.length}
                />

                {/* Monthly Budget Progress Bar */}
                {user?.monthly_budget && monthlyTotal && (() => {
                    const spent = monthlyTotal.total || 0;
                    const budget = user.monthly_budget!;
                    const pct = Math.min((spent / budget) * 100, 100);
                    const over = spent > budget;
                    const warning = pct >= 80 && !over;
                    const barColor = over ? 'bg-red-500' : warning ? 'bg-orange-400' : 'bg-primary';
                    return (
                        <div className={`rounded-2xl p-4 border ${over ? 'border-red-500/30 bg-red-500/5' : warning ? 'border-orange-400/30 bg-orange-400/5' : 'border-border/50 bg-card'}`}>
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <DollarSign className={`w-4 h-4 ${over ? 'text-red-500' : warning ? 'text-orange-400' : 'text-primary'}`} />
                                    <span className="text-sm font-semibold text-foreground">
                                        {over ? '⚠️ Over Budget!' : warning ? '⚡ Approaching Budget' : 'Monthly Budget'}
                                    </span>
                                </div>
                                <span className="text-sm font-bold text-foreground">
                                    {user.home_currency} {spent.toFixed(2)} / {budget.toFixed(2)}
                                </span>
                            </div>
                            <div className="w-full bg-secondary/40 rounded-full h-2.5 overflow-hidden">
                                <div
                                    className={`${barColor} h-2.5 rounded-full transition-all duration-700`}
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {over
                                    ? `You've exceeded your budget by ${user.home_currency} ${(spent - budget).toFixed(2)}.`
                                    : `${user.home_currency} ${(budget - spent).toFixed(2)} remaining — ${pct.toFixed(0)}% used.`}
                            </p>
                        </div>
                    );
                })()}

                {/* Free Trial Countdown */}
                {(() => {
                    const trials = subscriptions.filter(s => s.is_trial && s.trial_end_date);
                    if (!trials.length) return null;
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const sorted = [...trials].sort((a, b) => new Date(a.trial_end_date!).getTime() - new Date(b.trial_end_date!).getTime());
                    return (
                        <div className="rounded-2xl border border-orange-500/25 bg-orange-500/5 p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <Clock className="w-4 h-4 text-orange-500" />
                                <h3 className="text-sm font-bold text-foreground">Free Trials Ending Soon</h3>
                                <span className="text-xs bg-orange-500/15 text-orange-500 px-2 py-0.5 rounded-full font-semibold">{trials.length}</span>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {sorted.map(sub => {
                                    const end = new Date(sub.trial_end_date!);
                                    end.setHours(0, 0, 0, 0);
                                    const days = Math.round((end.getTime() - today.getTime()) / 86400000);
                                    const urgent = days <= 2;
                                    return (
                                        <div key={sub.id} className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm ${urgent ? 'border-red-500/30 bg-red-500/8' : 'border-orange-500/20 bg-card'}`}>
                                            <span className="text-base">{sub.logo}</span>
                                            <div>
                                                <div className="font-semibold text-foreground text-xs leading-tight">{sub.service_name}</div>
                                                <div className={`text-[10px] font-bold ${urgent ? 'text-red-500' : 'text-orange-500'}`}>
                                                    {days < 0 ? 'Expired' : days === 0 ? 'Ends today!' : `${days}d left`}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })()}

                {/* Analytics Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="bg-card rounded-2xl p-5 border border-border/50" style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
                        <UpcomingPayments subscriptions={upcomingSubscriptions} />
                    </div>
                    <div className="bg-card rounded-2xl p-5 border border-border/50" style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
                        <SpendingByCategory homeCurrency={user?.home_currency || 'USD'} />
                    </div>
                </div>

                {/* Spending Trends */}
                <div className="bg-card rounded-2xl p-5 border border-border/50" style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
                    <SpendingTrends homeCurrency={user?.home_currency || 'USD'} hasData={subscriptions.length > 0} />
                </div>

                {/* Active Subscriptions */}
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-primary/10 rounded-lg">
                            <LayoutGrid className="w-4 h-4 text-primary" />
                        </div>
                        <h2 className="text-base font-bold text-foreground">All Subscriptions</h2>
                        <div className="h-px flex-1 bg-border/40 ml-2" />
                    </div>
                    <div className="space-y-4">
                        <FilterControls
                            searchQuery={searchQuery}
                            onSearchChange={setSearchQuery}
                            selectedCategory={selectedCategory}
                            onCategoryChange={setSelectedCategory}
                            sortBy={sortBy}
                            onSortChange={setSortBy}
                            showTrialsOnly={showTrialsOnly}
                            onTrialsToggle={() => setShowTrialsOnly(!showTrialsOnly)}
                            onClearFilters={handleClearFilters}
                            hasActiveFilters={hasActiveFilters}
                            userCategories={userCategories}
                        />
                        <SubscriptionGrid
                            subscriptions={filteredSubscriptions}
                            onDelete={handleDeleteSubscription}
                            onRefresh={fetchData}
                            userCategories={userCategories}
                        />
                    </div>
                </div>

                {/* Subscription History */}
                <div>
                    <button
                        onClick={handleToggleHistory}
                        className="flex items-center gap-2 w-full group"
                    >
                        <div className="p-1.5 bg-secondary/60 group-hover:bg-secondary rounded-lg transition-colors">
                            <History className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <h2 className="text-base font-bold text-muted-foreground group-hover:text-foreground transition-colors">
                            Subscription History
                        </h2>
                        <div className="h-px flex-1 bg-border/40 ml-2" />
                        {showHistory
                            ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
                            : <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        }
                    </button>

                    {showHistory && (
                        <div className="mt-4">
                            {loadingHistory ? (
                                <div className="flex items-center justify-center py-10">
                                    <Loader className="w-6 h-6 text-primary animate-spin" />
                                </div>
                            ) : cancelledSubs.length === 0 ? (
                                <div className="text-center py-10 bg-card rounded-2xl border border-dashed border-border/50">
                                    <History className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                                    <p className="text-sm text-muted-foreground">No cancelled subscriptions yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {cancelledSubs.map((sub) => (
                                        <div
                                            key={sub.id}
                                            className="bg-card rounded-xl border border-border/40 overflow-hidden opacity-70 hover:opacity-100 transition-opacity"
                                        >
                                            <div className="flex items-center gap-4 p-4">
                                                <div className="w-1 self-stretch rounded-full flex-shrink-0 bg-border/60" />
                                                <div
                                                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 grayscale"
                                                    style={{ backgroundColor: sub.color }}
                                                >
                                                    {sub.logo}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-bold text-foreground truncate">{sub.service_name}</h3>
                                                        <span className="text-[10px] font-semibold uppercase tracking-wider bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full flex-shrink-0">
                                                            Cancelled
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />
                                                            {sub.billing_cycle}
                                                        </span>
                                                        {sub.updated_at && (
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="w-3 h-3" />
                                                                Cancelled {formatDate(sub.updated_at, user)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="text-right flex-shrink-0 mr-2">
                                                    <div className="text-base font-black text-foreground/60">
                                                        {sub.cost}
                                                        <span className="text-xs font-medium text-muted-foreground ml-1">{sub.currency}</span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleRestoreSubscription(sub.id)}
                                                    disabled={restoringId === sub.id}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-lg text-xs font-semibold transition-all flex-shrink-0 disabled:opacity-50"
                                                    title="Restore subscription"
                                                >
                                                    {restoringId === sub.id
                                                        ? <Loader className="w-3.5 h-3.5 animate-spin" />
                                                        : <RotateCcw className="w-3.5 h-3.5" />
                                                    }
                                                    Restore
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>

            {showAddModal && (
                <AddSubscriptionModal
                    onClose={() => setShowAddModal(false)}
                    onSuccess={handleAddSubscription}
                    userCategories={userCategories}
                />
            )}

            {showUpgradeModal && (
                <UpgradeModal
                    isOpen={showUpgradeModal}
                    onClose={() => setShowUpgradeModal(false)}
                    currentTier={user?.effective_tier || 'BASIC'}
                />
            )}
        </div>
    );
};

export default Dashboard;
