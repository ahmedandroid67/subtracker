import React, { useState, useEffect } from 'react';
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
import { Loader } from 'lucide-react';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [upcomingSubscriptions, setUpcomingSubscriptions] = useState<Subscription[]>([]);
    const [monthlyTotal, setMonthlyTotal] = useState<MonthlyTotal | null>(null);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);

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
                    <SpendingTrends homeCurrency={user?.home_currency || 'USD'} />
                </div>

                {/* Upcoming Payments */}
                {upcomingSubscriptions.length > 0 && (
                    <UpcomingPayments
                        subscriptions={upcomingSubscriptions}
                        homeCurrency={user?.home_currency || 'USD'}
                    />
                )}

                {/* All Subscriptions */}
                <SubscriptionGrid
                    subscriptions={subscriptions}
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
