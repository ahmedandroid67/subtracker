import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscriptionsAPI, analyticsAPI } from '../services/api';
import type { Subscription, MonthlyTotal } from '../types';
import Header from '../components/Header';
import StatsCards from '../components/StatsCards';
import UpcomingPayments from '../components/UpcomingPayments';
import SubscriptionGrid from '../components/SubscriptionGrid';
import AddSubscriptionModal from '../components/AddSubscriptionModal';
import SpendingByCategory from '../components/SpendingByCategory';
import SpendingTrends from '../components/SpendingTrends';
import FilterControls from '../components/FilterControls';
import PaymentExpiryAlert from '../components/PaymentExpiryAlert';
import { Loader } from 'lucide-react';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [upcomingSubscriptions, setUpcomingSubscriptions] = useState<Subscription[]>([]);
    const [monthlyTotal, setMonthlyTotal] = useState<MonthlyTotal | null>(null);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);

    // Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [sortBy, setSortBy] = useState('name-asc');
    const [showTrialsOnly, setShowTrialsOnly] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [subs, upcoming, total] = await Promise.all([
                subscriptionsAPI.getAll(),
                subscriptionsAPI.getUpcoming(),
                analyticsAPI.getMonthlyTotal(),
            ]);
            setSubscriptions(subs);
            setUpcomingSubscriptions(upcoming);
            setMonthlyTotal(total);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddSubscription = () => {
        setShowAddModal(false);
        fetchData(); // Refresh data
    };

    const handleDeleteSubscription = async (id: string) => {
        if (window.confirm('Are you sure you want to cancel this subscription?')) {
            try {
                await subscriptionsAPI.delete(id);
                fetchData(); // Refresh data
            } catch (error) {
                console.error('Error deleting subscription:', error);
            }
        }
    };

    // Filter and sort subscriptions
    const filteredSubscriptions = useMemo(() => {
        let filtered = [...subscriptions];

        // Apply search filter
        if (searchQuery) {
            filtered = filtered.filter(sub =>
                sub.service_name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Apply category filter
        if (selectedCategory !== 'All Categories') {
            filtered = filtered.filter(sub => sub.category === selectedCategory);
        }

        // Apply trials filter
        if (showTrialsOnly) {
            filtered = filtered.filter(sub => sub.is_trial);
        }

        // Apply sorting
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'name-asc':
                    return a.service_name.localeCompare(b.service_name);
                case 'cost-asc':
                    return a.cost - b.cost;
                case 'cost-desc':
                    return b.cost - a.cost;
                case 'date-asc':
                    return new Date(a.next_billing_date).getTime() - new Date(b.next_billing_date).getTime();
                default:
                    return 0;
            }
        });

        return filtered;
    }, [subscriptions, searchQuery, selectedCategory, sortBy, showTrialsOnly]);

    // Check if any filters are active
    const hasActiveFilters = searchQuery !== '' || selectedCategory !== 'All Categories' || showTrialsOnly;

    // Filter handlers
    const handleClearFilters = () => {
        setSearchQuery('');
        setSelectedCategory('All Categories');
        setSortBy('name-asc');
        setShowTrialsOnly(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader className="w-12 h-12 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
            <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '4s' }} />

            <Header onAddClick={() => setShowAddModal(true)} />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
                {/* Expiry Alerts */}
                <div className="mb-10">
                    <PaymentExpiryAlert />
                </div>

                {/* Stats Cards */}
                <StatsCards
                    monthlyTotal={monthlyTotal?.total || 0}
                    currency={user?.home_currency || 'USD'}
                    activeCount={subscriptions.filter(s => s.status === 'active').length}
                    upcomingCount={upcomingSubscriptions.length}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Main Content Area (8/12) */}
                    <div className="lg:col-span-8 space-y-12">
                        {/* Analytics Charts */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-card/30 backdrop-blur-xl rounded-[2.5rem] p-4 border border-border/50 shadow-xl hover:border-primary/20 transition-all duration-500">
                                <SpendingByCategory homeCurrency={user?.home_currency || 'USD'} />
                            </div>
                            <div className="bg-card/30 backdrop-blur-xl rounded-[2.5rem] p-4 border border-border/50 shadow-xl hover:border-primary/20 transition-all duration-500">
                                <SpendingTrends
                                    homeCurrency={user?.home_currency || 'USD'}
                                    hasData={subscriptions.length > 0}
                                />
                            </div>
                        </div>

                        {/* All Subscriptions List/Grid */}
                        <div className="space-y-8">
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
                            />

                            <SubscriptionGrid
                                subscriptions={filteredSubscriptions}
                                onDelete={handleDeleteSubscription}
                                onRefresh={fetchData}
                            />
                        </div>
                    </div>

                    {/* Sidebar Area (4/12) */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-24 space-y-8">
                            <div className="bg-card/50 backdrop-blur-xl rounded-[2.5rem] p-8 border border-border/50 shadow-2xl">
                                <UpcomingPayments
                                    subscriptions={upcomingSubscriptions}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Add Subscription Modal */}
            {showAddModal && (
                <AddSubscriptionModal
                    onClose={() => setShowAddModal(false)}
                    onSuccess={handleAddSubscription}
                />
            )}
        </div>
    );
};

export default Dashboard;
