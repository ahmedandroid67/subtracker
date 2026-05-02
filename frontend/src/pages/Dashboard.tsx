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
import { Loader, AlertCircle, Zap, LayoutGrid } from 'lucide-react';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [upcomingSubscriptions, setUpcomingSubscriptions] = useState<Subscription[]>([]);
    const [monthlyTotal, setMonthlyTotal] = useState<MonthlyTotal | null>(null);
    const [userCategories, setUserCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);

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

    useEffect(() => { fetchData(); }, []);

    const handleAddSubscription = () => { setShowAddModal(false); fetchData(); };

    const handleDeleteSubscription = async (id: string) => {
        if (window.confirm('Are you sure you want to cancel this subscription?')) {
            try {
                await subscriptionsAPI.delete(id);
                fetchData();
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

                {/* Analytics Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* Upcoming Payments */}
                    <div className="bg-card rounded-2xl p-5 border border-border/50" style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
                        <UpcomingPayments subscriptions={upcomingSubscriptions} />
                    </div>

                    {/* Spending By Category */}
                    <div className="bg-card rounded-2xl p-5 border border-border/50" style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
                        <SpendingByCategory homeCurrency={user?.home_currency || 'USD'} />
                    </div>
                </div>

                {/* Spending Trends — full width */}
                <div className="bg-card rounded-2xl p-5 border border-border/50" style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
                    <SpendingTrends
                        homeCurrency={user?.home_currency || 'USD'}
                        hasData={subscriptions.length > 0}
                    />
                </div>

                {/* Subscriptions Section */}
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
