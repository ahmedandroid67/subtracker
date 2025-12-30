import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Subscription, Category } from '../types';
import { Grid as GridIcon, List, Trash2, Edit, Package, Clock, CheckCircle, Share2, X } from 'lucide-react';
import EditSubscriptionModal from './EditSubscriptionModal';

interface SubscriptionGridProps {
    subscriptions: Subscription[];
    onDelete: (id: string) => void;
    onRefresh: () => void;
    userCategories: Category[];
}

const SubscriptionGrid: React.FC<SubscriptionGridProps> = ({ subscriptions, onDelete, onRefresh, userCategories }) => {
    const { t, i18n } = useTranslation();
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
    const [snoozeModal, setSnoozeModal] = useState<{ show: boolean; subscription: Subscription | null }>({ show: false, subscription: null });
    const [shareModal, setShareModal] = useState<{ show: boolean; subscription: Subscription | null }>({ show: false, subscription: null });

    const handleEditSuccess = () => {
        setEditingSubscription(null);
        onRefresh();
    };

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString(i18n.language, {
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

            alert(`✅ ${t('common.snooze')}! ${t('common.next_payment')} ${formatDate(newDate.toISOString())}`);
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

            alert(`✅ ${t('common.paid')} - ${subscription.service_name}!`);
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
            <div className="text-center py-20 bg-secondary/5 rounded-[2.5rem] border-2 border-dashed border-border/30">
                <div className="inline-block bg-primary/10 p-10 rounded-full mb-6 animate-float">
                    <Package className="w-20 h-20 text-primary" />
                </div>
                <h3 className="text-3xl font-extrabold text-foreground mb-3">{t('common.no_subscriptions')}</h3>
                <p className="text-muted-foreground text-lg max-w-md mx-auto">
                    Transform the way you manage your expenses. Add your first subscription to get started.
                </p>
            </div>
        );
    }

    return (
        <div className="mb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-2xl">
                        <GridIcon className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-foreground">{t('common.my_subscriptions')}</h2>
                        <p className="text-muted-foreground font-medium">
                            {t('common.managing')} <span className="text-primary font-bold">{subscriptions.length}</span> {t('common.services')}
                        </p>
                    </div>
                </div>

                {/* View Toggle Buttons */}
                <div className="flex items-center p-1.5 bg-secondary/20 backdrop-blur-md rounded-2xl border border-border/10">
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all duration-300 ${viewMode === 'grid'
                            ? 'bg-card text-primary shadow-xl font-bold scale-105'
                            : 'text-muted-foreground hover:text-foreground'
                            }`}
                    >
                        <GridIcon className="w-4 h-4" />
                        {t('common.grid')}
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all duration-300 ${viewMode === 'list'
                            ? 'bg-card text-primary shadow-xl font-bold scale-105'
                            : 'text-muted-foreground hover:text-foreground'
                            }`}
                    >
                        <List className="w-4 h-4" />
                        {t('common.list')}
                    </button>
                </div>
            </div>

            {/* Grid View */}
            {viewMode === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                    {subscriptions.map((sub) => (
                        <div
                            key={sub.id}
                            className="group bg-card rounded-[2rem] shadow-xl hover:shadow-2xl dark:shadow-black/20 dark:hover:shadow-primary/10 border border-border/50 overflow-hidden transition-all duration-500 hover:-translate-y-2 flex flex-col"
                        >
                            {/* Header with logo */}
                            <div
                                className="h-28 flex items-center justify-center text-6xl relative overflow-hidden transition-transform duration-500 group-hover:scale-105"
                                style={{ backgroundColor: sub.color }}
                            >
                                <div className="absolute inset-0 bg-black/5" />
                                <span className="relative z-10 drop-shadow-2xl animate-float" style={{ animationDelay: `${Math.random() * 2}s` }}>
                                    {sub.logo}
                                </span>
                            </div>

                            {/* Content */}
                            <div className="p-6 flex-1 flex flex-col">
                                <div className="mb-6">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-2xl font-bold text-foreground line-clamp-1">{sub.service_name}</h3>
                                    </div>
                                    <div className="flex gap-2 items-center">
                                        {sub.category && (
                                            <span className="text-xs font-bold uppercase tracking-wider bg-secondary/50 text-muted-foreground px-3 py-1 rounded-full border border-border/20">
                                                {t(`categories.${sub.category.toLowerCase()}`)}
                                            </span>
                                        )}
                                        {sub.is_trial && (
                                            <span className="text-xs font-bold uppercase tracking-wider bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full border border-orange-500/20">
                                                {t('common.trial')}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-4 mb-8">
                                    <div className="flex items-center justify-between p-3 bg-secondary/5 rounded-2xl border border-border/10">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-primary/10 rounded-lg">
                                                <Clock className="w-4 h-4 text-primary" />
                                            </div>
                                            <span className="text-sm font-semibold text-muted-foreground">{sub.billing_cycle}</span>
                                        </div>
                                        <span className="text-2xl font-black text-foreground">
                                            {sub.cost}<span className="text-sm ml-1 text-muted-foreground font-medium">{sub.currency}</span>
                                        </span>
                                    </div>

                                    <div className="px-1 text-sm font-medium flex justify-between items-center">
                                        <span className="text-muted-foreground">{t('common.next_payment')}</span>
                                        <span className="text-foreground font-bold">{formatDate(sub.next_billing_date)}</span>
                                    </div>
                                </div>

                                {/* Actions Container */}
                                <div className="mt-auto space-y-3 pt-6 border-t border-border/10 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setSnoozeModal({ show: true, subscription: sub })}
                                            className="flex-1 p-3 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 rounded-xl transition-all flex items-center justify-center gap-2 font-bold text-xs"
                                        >
                                            <Clock className="w-4 h-4" />
                                            {t('common.snooze')}
                                        </button>
                                        <button
                                            onClick={() => handleMarkAsPaid(sub.id)}
                                            className="flex-1 p-3 bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded-xl transition-all flex items-center justify-center gap-2 font-bold text-xs"
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                            {t('common.paid')}
                                        </button>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setEditingSubscription(sub)}
                                            className="p-3 bg-secondary/20 hover:bg-primary/10 hover:text-primary text-muted-foreground rounded-xl transition-all"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleShare(sub)}
                                            className="p-3 bg-secondary/20 hover:bg-primary/10 hover:text-primary text-muted-foreground rounded-xl transition-all"
                                        >
                                            <Share2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => onDelete(sub.id)}
                                            className="flex-1 p-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all font-bold text-xs flex items-center justify-center gap-2"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            {t('common.delete')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
                <div className="space-y-4">
                    {subscriptions.map((sub) => (
                        <div
                            key={sub.id}
                            className="group bg-card rounded-3xl shadow-lg hover:shadow-xl border border-border/50 p-6 flex items-center gap-8 transition-all duration-300 hover:translate-x-2"
                        >
                            {/* Logo */}
                            <div
                                className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-2xl shrink-0 group-hover:scale-110 transition-transform duration-500"
                                style={{ backgroundColor: sub.color }}
                            >
                                {sub.logo}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-4 mb-2">
                                    <h3 className="text-2xl font-bold text-foreground truncate">{sub.service_name}</h3>
                                    <div className="flex gap-2 shrink-0">
                                        {sub.category && (
                                            <span className="text-[10px] font-black uppercase tracking-widest bg-secondary px-2.5 py-1 rounded-lg text-muted-foreground">
                                                {t(`categories.${sub.category.toLowerCase()}`)}
                                            </span>
                                        )}
                                        {sub.is_trial && (
                                            <span className="text-[10px] font-black uppercase tracking-widest bg-orange-500 text-white px-2.5 py-1 rounded-lg">
                                                {t('common.trial')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-primary/60" />
                                        {t('common.next_payment')}: <span className="text-foreground">{formatDate(sub.next_billing_date)}</span>
                                    </div>
                                    <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-border" />
                                    <div className="hidden md:block">
                                        {t('common.frequency')}: <span className="text-foreground">{sub.billing_cycle}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Price */}
                            <div className="text-right shrink-0">
                                <div className="text-3xl font-black text-foreground">
                                    {sub.cost}
                                    <span className="text-sm ml-1.5 text-muted-foreground">{sub.currency}</span>
                                </div>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('common.per_month_short')}</p>
                            </div>

                            {/* Quick Actions (List) */}
                            <div className="flex items-center gap-2 pl-6 border-l border-border/20">
                                <button
                                    onClick={() => setEditingSubscription(sub)}
                                    className="p-3 bg-secondary/50 hover:bg-primary/10 hover:text-primary text-muted-foreground rounded-2xl transition-all"
                                >
                                    <Edit className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => onDelete(sub.id)}
                                    className="p-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl transition-all"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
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
                    userCategories={userCategories}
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
