import React, { useState } from 'react';
import type { Subscription } from '../types';
import { Grid as GridIcon, List, Trash2, Edit, Package, Clock, CheckCircle, Share2 } from 'lucide-react';
import EditSubscriptionModal from './EditSubscriptionModal';

interface SubscriptionGridProps {
    subscriptions: Subscription[];
    onDelete: (id: string) => void;
    onRefresh: () => void;
}

const SubscriptionGrid: React.FC<SubscriptionGridProps> = ({ subscriptions, onDelete, onRefresh }) => {
    const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const handleEditSuccess = () => {
        setEditingSubscription(null);
        onRefresh();
    };

    const formatDate = (date: string): string => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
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
                                                onClick={() => console.log('Snooze', sub.id)}
                                                className="flex flex-col items-center justify-center py-2 px-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 rounded-lg transition-colors text-xs font-medium"
                                                title="Snooze - Postpone next billing"
                                            >
                                                <Clock className="w-4 h-4 mb-1" />
                                                Snooze
                                            </button>
                                            <button
                                                onClick={() => console.log('Mark as Paid', sub.id)}
                                                className="flex flex-col items-center justify-center py-2 px-2 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/40 text-green-700 dark:text-green-400 rounded-lg transition-colors text-xs font-medium"
                                                title="Mark as Paid"
                                            >
                                                <CheckCircle className="w-4 h-4 mb-1" />
                                                Paid
                                            </button>
                                            <button
                                                onClick={() => console.log('Share', sub.id)}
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
        </div>
    );
};

export default SubscriptionGrid;
