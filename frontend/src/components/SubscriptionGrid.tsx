import React, { useState } from 'react';
import type { Subscription } from '../types';
import { Grid as GridIcon, List, Trash2, Edit, Package, Clock, CheckCircle, Share2, X } from 'lucide-react';
import EditSubscriptionModal from './EditSubscriptionModal';

interface SubscriptionGridProps {
    subscriptions: Subscription[];
    onDelete: (id: string) => void;
    onRefresh: () => void;
}

const SubscriptionGrid: React.FC<SubscriptionGridProps> = ({ subscriptions, onDelete, onRefresh }) => {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
    const [snoozeModal, setSnoozeModal] = useState<{ show: boolean; subscription: Subscription | null }>({ show: false, subscription: null });
    const [shareModal, setShareModal] = useState<{ show: boolean; subscription: Subscription | null }>({ show: false, subscription: null });
    const [snoozeDays, setSnoozeDays] = useState<number>(7);

    const handleEditSuccess = () => {
        setEditingSubscription(null);
        onRefresh();
    };

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    // Handler for Snooze action
    const handleSnooze = async (subscriptionId: string, days: number) => {
        try {
            // Calculate new billing date
            const subscription = subscriptions.find(sub => sub.id === subscriptionId);
            if (!subscription) return;

            const currentDate = new Date(subscription.next_billing_date);
            const newDate = new Date(currentDate);
            newDate.setDate(currentDate.getDate() + days);

            // TODO: Add API call to update subscription
            console.log(`Snoozing subscription ${subscriptionId} by ${days} days. New date: ${newDate.toISOString()}`);

            alert(`✅ Subscription snoozed! Next billing date moved to ${formatDate(newDate.toISOString())}`);
            setSnoozeModal({ show: false, subscription: null });
            onRefresh();
        } catch (error) {
            console.error('Error snoozing subscription:', error);
            alert('Failed to snooze subscription');
        }
    };

    // Handler for Mark as Paid action
    const handleMarkAsPaid = async (subscriptionId: string) => {
        try {
            const subscription = subscriptions.find(sub => sub.id === subscriptionId);
            if (!subscription) return;

            // TODO: Add API call to record payment
            console.log(`Marking subscription ${subscriptionId} as paid`);

            alert(`✅ Payment recorded for ${subscription.service_name}!`);
            onRefresh();
        } catch (error) {
            console.error('Error marking as paid:', error);
            alert('Failed to mark as paid');
        }
    };

    // Handler for Share action
    const handleShare = (subscription: Subscription) => {
        setShareModal({ show: true, subscription });
    };

    // Generate shareable link
    const generateShareLink = (subscription: Subscription) => {
        const baseUrl = window.location.origin;
        const shareData = btoa(JSON.stringify({
            name: subscription.service_name,
            cost: subscription.cost,
            currency: subscription.currency,
            billing: subscription.billing_cycle
        }));
        return `${baseUrl}/share/${shareData}`;
    };

    if (subscriptions.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="inline-block bg-gray-100 p-8 rounded-full mb-4">
                    <Package className="w-16 h-16 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No Subscriptions Yet</h3>
                <p className="text-gray-600">Click "Add Subscription" to get started tracking your subscriptions</p>
            </div>
        );
    }

    return (
        <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <GridIcon className="w-6 h-6 text-primary" />
                    <h2 className="text-2xl font-bold text-foreground">All Subscriptions</h2>
                    <span className="ml-3 bg-gray-200 text-gray-700 text-sm font-semibold px-3 py-1 rounded-full">
                        {subscriptions.length} {subscriptions.length === 1 ? 'subscription' : 'subscriptions'}
                    </span>
                </div>

                {/* View Toggle Buttons */}
                <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`flex items-center px-4 py-2 rounded-md transition-all ${viewMode === 'grid'
                            ? 'bg-white text-primary shadow-sm font-semibold'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                        title="Grid View"
                    >
                        <GridIcon className="w-4 h-4 mr-2" />
                        Grid
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={`flex items-center px-4 py-2 rounded-md transition-all ${viewMode === 'list'
                            ? 'bg-white text-primary shadow-sm font-semibold'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                        title="List View"
                    >
                        <List className="w-4 h-4 mr-2" />
                        List
                    </button>
                </div>
            </div>

            {/* Grid View */}
            {viewMode === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subscriptions.map((sub) => (
                        <div
                            key={sub.id}
                            className="bg-white dark:bg-gray-800/50 dark:border dark:border-gray-700/50 rounded-xl shadow-lg dark:shadow-gray-900/50 overflow-hidden hover:shadow-2xl dark:hover:shadow-gray-900/70 transition-all duration-300 transform hover:-translate-y-1"
                        >
                            {/* Header with logo */}
                            <div
                                className="h-24 flex items-center justify-center text-5xl"
                                style={{ backgroundColor: sub.color }}
                            >
                                {sub.logo}
                            </div>

                            {/* Content */}
                            <div className="p-5">
                                <div className="mb-4">
                                    <h3 className="text-xl font-bold text-gray-900 mb-1">{sub.service_name}</h3>
                                    {sub.category && (
                                        <span className="text-sm bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                            {sub.category}
                                        </span>
                                    )}
                                </div>

                                <div className="space-y-2 mb-4 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Cost:</span>
                                        <span className="font-bold text-gray-900">
                                            {sub.cost} {sub.currency}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Billing:</span>
                                        <span className="font-semibold text-gray-900">{sub.billing_cycle}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Next Payment:</span>
                                        <span className="font-semibold text-gray-900">{formatDate(sub.next_billing_date)}</span>
                                    </div>
                                    {sub.is_trial && (
                                        <div className="bg-yellow-100 border border-yellow-300 text-yellow-800 px-3 py-2 rounded text-xs font-semibold text-center">
                                            🎁 FREE TRIAL
                                        </div>
                                    )}
                                    {sub.status === 'cancelled' && (
                                        <div className="bg-red-100 border border-red-300 text-red-800 px-3 py-2 rounded text-xs font-semibold text-center">
                                            CANCELLED
                                        </div>
                                    )}
                                </div>

                                {/* Actions */}
                                {sub.status === 'active' && (
                                    <div className="space-y-2 pt-4 border-t">
                                        {/* Primary Actions */}
                                        <div className="grid grid-cols-3 gap-2">
                                            <button
                                                onClick={() => setSnoozeModal({ show: true, subscription: sub })}
                                                className="flex flex-col items-center justify-center py-2 px-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 rounded-lg transition-colors text-xs font-medium"
                                                title="Snooze - Postpone next billing"
                                            >
                                                <Clock className="w-4 h-4 mb-1" />
                                                Snooze
                                            </button>
                                            <button
                                                onClick={() => handleMarkAsPaid(sub.id)}
                                                className="flex flex-col items-center justify-center py-2 px-2 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/40 text-green-700 dark:text-green-400 rounded-lg transition-colors text-xs font-medium"
                                                title="Mark as Paid"
                                            >
                                                <CheckCircle className="w-4 h-4 mb-1" />
                                                Paid
                                            </button>
                                            <button
                                                onClick={() => handleShare(sub)}
                                                className="flex flex-col items-center justify-center py-2 px-2 bg-purple-50 hover:bg-purple-100 dark:bg-purple-900/20 dark:hover:bg-purple-900/40 text-purple-700 dark:text-purple-400 rounded-lg transition-colors text-xs font-medium"
                                                title="Share - Generate link for split costs"
                                            >
                                                <Share2 className="w-4 h-4 mb-1" />
                                                Share
                                            </button>
                                        </div>

                                        {/* Secondary Actions */}
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => setEditingSubscription(sub)}
                                                className="flex-1 flex items-center justify-center py-2 px-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors text-sm font-medium"
                                                title="Edit"
                                            >
                                                <Edit className="w-4 h-4 mr-1" />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => onDelete(sub.id)}
                                                className="flex-1 flex items-center justify-center py-2 px-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-400 rounded-lg transition-colors text-sm font-medium"
                                                title="Cancel"
                                            >
                                                <Trash2 className="w-4 h-4 mr-1" />
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
                <div className="space-y-3">
                    {subscriptions.map((sub) => (
                        <div
                            key={sub.id}
                            className="bg-white dark:bg-gray-800/50 dark:border dark:border-gray-700/50 rounded-xl shadow-md dark:shadow-gray-900/50 hover:shadow-lg dark:hover:shadow-gray-900/70 transition-all duration-200 p-5"
                        >
                            <div className="flex items-center justify-between">
                                {/* Left side with logo and info */}
                                <div className="flex items-center space-x-4 flex-1">
                                    {/* Logo */}
                                    <div
                                        className="w-16 h-16 rounded-lg flex items-center justify-center text-3xl shadow-md flex-shrink-0"
                                        style={{ backgroundColor: sub.color }}
                                    >
                                        {sub.logo}
                                    </div>

                                    {/* Details */}
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h3 className="text-xl font-bold text-gray-900">{sub.service_name}</h3>
                                            {sub.category && (
                                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                                    {sub.category}
                                                </span>
                                            )}
                                            {sub.is_trial && (
                                                <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded">
                                                    TRIAL
                                                </span>
                                            )}
                                            {sub.status === 'cancelled' && (
                                                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                                                    CANCELLED
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center space-x-6 text-sm text-gray-600">
                                            <span>
                                                <span className="font-semibold text-gray-900">{sub.cost}</span> {sub.currency}
                                            </span>
                                            <span>•</span>
                                            <span>{sub.billing_cycle}</span>
                                            <span>•</span>
                                            <span>Next: {formatDate(sub.next_billing_date)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                {sub.status === 'active' && (
                                    <div className="flex items-center space-x-2 ml-4">
                                        <button
                                            onClick={() => setEditingSubscription(sub)}
                                            className="flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-medium"
                                            title="Edit"
                                        >
                                            <Edit className="w-4 h-4 mr-1" />
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => onDelete(sub.id)}
                                            className="flex items-center px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors text-sm font-medium"
                                            title="Cancel"
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" />
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Edit Subscription Modal */}
            {editingSubscription && (
                <EditSubscriptionModal
                    subscription={editingSubscription}
                    onClose={() => setEditingSubscription(null)}
                    onSuccess={handleEditSuccess}
                />
            )}

            {/* Snooze Modal */}
            {snoozeModal.show && snoozeModal.subscription && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-card rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-foreground">Snooze Subscription</h3>
                            <button
                                onClick={() => setSnoozeModal({ show: false, subscription: null })}
                                className="text-muted-foreground hover:text-foreground"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-muted-foreground mb-4">
                            Postpone the next billing date for <strong>{snoozeModal.subscription.service_name}</strong>
                        </p>

                        <div className="space-y-3 mb-6">
                            <button
                                onClick={() => handleSnooze(snoozeModal.subscription!.id, 7)}
                                className="w-full py-3 px-4 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 rounded-lg transition-colors font-medium"
                            >
                                Snooze for 7 days
                            </button>
                            <button
                                onClick={() => handleSnooze(snoozeModal.subscription!.id, 14)}
                                className="w-full py-3 px-4 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 rounded-lg transition-colors font-medium"
                            >
                                Snooze for 14 days
                            </button>
                            <button
                                onClick={() => handleSnooze(snoozeModal.subscription!.id, 30)}
                                className="w-full py-3 px-4 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 rounded-lg transition-colors font-medium"
                            >
                                Snooze for 30 days
                            </button>
                        </div>

                        <button
                            onClick={() => setSnoozeModal({ show: false, subscription: null })}
                            className="w-full py-2 px-4 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Share Modal */}
            {shareModal.show && shareModal.subscription && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Share Subscription</h3>
                            <button
                                onClick={() => setShareModal({ show: false, subscription: null })}
                                className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                            Share <strong className="text-gray-900 dark:text-white">{shareModal.subscription.service_name}</strong> for split costs
                        </p>

                        <div className="bg-gray-100 dark:bg-gray-900 rounded-lg p-3 mb-4 border border-gray-200 dark:border-gray-700">
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Shareable Link:</p>
                            <p className="text-sm text-gray-900 dark:text-white font-mono break-all">
                                {generateShareLink(shareModal.subscription)}
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(generateShareLink(shareModal.subscription!));
                                alert('Link copied to clipboard!');
                            }}
                            className="w-full py-3 px-4 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/40 text-purple-700 dark:text-purple-400 rounded-lg transition-colors font-medium mb-3"
                        >
                            📋 Copy Link
                        </button>

                        <button
                            onClick={() => setShareModal({ show: false, subscription: null })}
                            className="w-full py-2 px-4 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubscriptionGrid;
