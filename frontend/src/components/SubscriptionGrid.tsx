import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Subscription } from '../types';
import { Grid as GridIcon, List, Trash2, Edit, Package, Clock, CheckCircle, Share2, X } from 'lucide-react';
import EditSubscriptionModal from './EditSubscriptionModal';

interface SubscriptionGridProps {
    subscriptions: Subscription[];
    onDelete: (id: string) => void;
    onRefresh: () => void;
}

const SubscriptionGrid: React.FC<SubscriptionGridProps> = ({ subscriptions, onDelete, onRefresh }) => {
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {subscriptions.map((sub) => {
                        // Calculate billing cycle progress
                        const today = new Date();
                        const nextBilling = new Date(sub.next_billing_date);
                        const prevBilling = new Date(nextBilling);
                        if (sub.billing_cycle === 'Monthly') prevBilling.setMonth(nextBilling.getMonth() - 1);
                        else if (sub.billing_cycle === 'Weekly') prevBilling.setDate(nextBilling.getDate() - 7);
                        else if (sub.billing_cycle === 'Yearly') prevBilling.setFullYear(nextBilling.getFullYear() - 1);

                        const totalDays = (nextBilling.getTime() - prevBilling.getTime()) / (1000 * 60 * 60 * 24);
                        const daysRemaining = (nextBilling.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
                        const progress = Math.min(Math.max(((totalDays - daysRemaining) / totalDays) * 100, 0), 100);

                        return (
                            <div
                                key={sub.id}
                                className="group relative bg-white dark:bg-card rounded-[2.5rem] shadow-premium card-hover border border-border/40 overflow-hidden flex flex-col h-full"
                            >
                                {/* Header with Pattern and Logo */}
                                <div
                                    className="h-32 flex items-center justify-center text-6xl relative overflow-hidden transition-all duration-700 group-hover:h-40"
                                    style={{ backgroundColor: sub.color }}
                                >
                                    <div className="absolute inset-0 opacity-20 bg-pattern transform scale-150 rotate-12" />
                                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20" />

                                    <span className="relative z-10 drop-shadow-2xl translate-y-2 group-hover:scale-110 transition-transform duration-500">
                                        {sub.logo}
                                    </span>

                                    {/* Glass Overlay on Hover */}
                                    <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                                        <button
                                            onClick={() => setEditingSubscription(sub)}
                                            className="bg-white/90 text-slate-900 px-6 py-2.5 rounded-2xl font-black text-sm shadow-2xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 hover:scale-105"
                                        >
                                            {t('common.manage')}
                                        </button>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-7 flex-1 flex flex-col">
                                    <div className="mb-6">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-2xl font-black text-foreground tracking-tight group-hover:text-primary transition-colors">{sub.service_name}</h3>
                                        </div>
                                        <div className="flex flex-wrap gap-2 items-center">
                                            {sub.category && (
                                                <span className="text-[10px] font-black uppercase tracking-[0.1em] bg-slate-100 dark:bg-primary/10 text-muted-foreground px-3 py-1 rounded-full border border-border/30">
                                                    {sub.category}
                                                </span>
                                            )}
                                            {sub.is_trial && (
                                                <span className="text-[10px] font-black uppercase tracking-[0.1em] bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full border border-orange-500/20">
                                                    {t('common.trial')}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-4 mb-8">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4 text-primary/60" />
                                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{sub.billing_cycle}</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-3xl font-black text-foreground">{sub.cost}</span>
                                                <span className="text-xs ml-1 text-muted-foreground font-black uppercase">{sub.currency}</span>
                                            </div>
                                        </div>

                                        {/* Billing Progress Bar */}
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                                                <span>{formatDate(prevBilling.toISOString())}</span>
                                                <span className="text-primary">{Math.max(0, Math.ceil(daysRemaining))} Days Left</span>
                                            </div>
                                            <div className="progress-bg h-1.5 overflow-hidden">
                                                <div
                                                    className="progress-fill shadow-[0_0_10px_rgba(0,0,0,0.1)]"
                                                    style={{ width: `${progress}%`, backgroundColor: sub.color }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions Container */}
                                    <div className="mt-auto flex gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                                        <button
                                            onClick={() => setSnoozeModal({ show: true, subscription: sub })}
                                            className="flex-1 p-3 bg-slate-100 dark:bg-primary/5 hover:bg-blue-500 hover:text-white text-slate-600 dark:text-slate-400 rounded-2xl transition-all flex items-center justify-center font-bold"
                                            title={t('common.snooze')}
                                        >
                                            <Clock className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleMarkAsPaid(sub.id)}
                                            className="flex-1 p-3 bg-slate-100 dark:bg-primary/5 hover:bg-emerald-500 hover:text-white text-slate-600 dark:text-slate-400 rounded-2xl transition-all flex items-center justify-center font-bold"
                                            title={t('common.paid')}
                                        >
                                            <CheckCircle className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleShare(sub)}
                                            className="flex-1 p-3 bg-slate-100 dark:bg-primary/5 hover:bg-indigo-500 hover:text-white text-slate-600 dark:text-slate-400 rounded-2xl transition-all flex items-center justify-center font-bold"
                                            title={t('common.share')}
                                        >
                                            <Share2 className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => onDelete(sub.id)}
                                            className="flex-1 p-3 bg-slate-100 dark:bg-primary/5 hover:bg-rose-500 hover:text-white text-slate-600 dark:text-slate-400 rounded-2xl transition-all flex items-center justify-center font-bold"
                                            title={t('common.delete')}
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
                <div className="space-y-4">
                    {subscriptions.map((sub) => (
                        <div
                            key={sub.id}
                            className="group glass relative rounded-3xl border border-border/40 p-5 flex items-center gap-6 transition-all duration-300 hover:translate-x-2 shadow-premium"
                        >
                            {/* Accent Bar */}
                            <div
                                className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-10 rounded-r-full"
                                style={{ backgroundColor: sub.color }}
                            />

                            {/* Logo */}
                            <div
                                className="w-16 h-16 rounded-[1.25rem] flex items-center justify-center text-3xl shadow-xl shrink-0 group-hover:scale-110 transition-transform duration-500 relative overflow-hidden"
                                style={{ backgroundColor: sub.color }}
                            >
                                <div className="absolute inset-0 bg-pattern opacity-10 rotate-12" />
                                <span className="relative z-10">{sub.logo}</span>
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-1.5">
                                    <h3 className="text-xl font-black text-foreground truncate">{sub.service_name}</h3>
                                    <div className="flex gap-1.5 shrink-0">
                                        {sub.category && (
                                            <span className="text-[9px] font-black uppercase tracking-wider bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-full text-muted-foreground border border-border/20">
                                                {sub.category}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-5 text-xs font-bold text-muted-foreground/70">
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5 text-primary" />
                                        <span className="text-foreground">{formatDate(sub.next_billing_date)}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-border" />
                                        <span>{sub.billing_cycle}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Price */}
                            <div className="text-right shrink-0 px-6">
                                <div className="text-2xl font-black text-foreground">
                                    {sub.cost}
                                    <span className="text-[10px] ml-1 text-muted-foreground uppercase">{sub.currency}</span>
                                </div>
                            </div>

                            {/* Quick Actions (List) */}
                            <div className="flex items-center gap-2 pl-6 border-l border-border/30">
                                <button
                                    onClick={() => setEditingSubscription(sub)}
                                    className="p-3 bg-slate-50 dark:bg-white/5 hover:bg-primary/10 hover:text-primary text-muted-foreground rounded-2xl transition-all"
                                >
                                    <Edit className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => onDelete(sub.id)}
                                    className="p-3 bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-500 hover:text-white text-rose-500 rounded-2xl transition-all"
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
