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
        <div className="min-h-screen">
            <Header onAddClick={() => setShowAddModal(true)} />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Expiry Alerts */}
                <PaymentExpiryAlert />

                {/* Stats Cards */}
                <StatsCards
                    monthlyTotal={monthlyTotal?.total || 0}
                    currency={user?.home_currency || 'USD'}
                    activeCount={subscriptions.filter(s => s.status === 'active').length}
                    upcomingCount={upcomingSubscriptions.length}
                />

                {/* Analytics Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <SpendingByCategory homeCurrency={user?.home_currency || 'USD'} />
                    <SpendingTrends
                        homeCurrency={user?.home_currency || 'USD'}
                        hasData={subscriptions.length > 0}
                    />
                </div>

                {/* Upcoming Payments */}
                {upcomingSubscriptions.length > 0 && (
                    <UpcomingPayments
                        subscriptions={upcomingSubscriptions}
                        homeCurrency={user?.home_currency || 'USD'}
                    />
                )}

                {/* All Subscriptions */}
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
