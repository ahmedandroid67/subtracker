import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/dateUtils';
import type { Subscription, Category } from '../types';
import { Grid as GridIcon, List, Trash2, Edit, Package, Clock, CheckCircle, Share2, X, Calendar, Loader, Star } from 'lucide-react';
import EditSubscriptionModal from './EditSubscriptionModal';
import { subscriptionsAPI } from '../services/api';

const RATING_LABELS = ['', 'Not worth it', 'Below average', 'Neutral', 'Worth it', 'Must have'];
const RATING_COLORS = ['', 'text-red-500', 'text-orange-400', 'text-yellow-400', 'text-blue-400', 'text-green-500'];

const StarRating: React.FC<{ subId: string; rating: number | null; onRate: (id: string, r: number) => void }> = ({ subId, rating, onRate }) => {
    const [hover, setHover] = useState(0);
    const active = hover || rating || 0;
    return (
        <div className="flex items-center gap-0.5" title={RATING_LABELS[active] || 'Rate this subscription'}>
            {[1, 2, 3, 4, 5].map(n => (
                <button
                    key={n}
                    onMouseEnter={() => setHover(n)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => onRate(subId, n === rating ? 0 : n)}
                    className="transition-transform hover:scale-125 focus:outline-none"
                >
                    <Star
                        className={`w-3.5 h-3.5 transition-colors ${n <= active ? RATING_COLORS[active] || 'text-yellow-400' : 'text-muted-foreground/30'}`}
                        fill={n <= active ? 'currentColor' : 'none'}
                    />
                </button>
            ))}
            {active > 0 && (
                <span className={`text-[10px] font-medium ml-1 ${RATING_COLORS[active]}`}>
                    {RATING_LABELS[active]}
                </span>
            )}
        </div>
    );
};

interface SubscriptionGridProps {
    subscriptions: Subscription[];
    onDelete: (id: string) => void;
    onRefresh: () => void;
    userCategories: Category[];
}

const SubscriptionGrid: React.FC<SubscriptionGridProps> = ({ subscriptions, onDelete, onRefresh, userCategories }) => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [viewMode, setViewMode] = useState<'grid' | 'list'>((user?.default_view?.toLowerCase() as 'grid' | 'list') || 'grid');
    const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
    const [snoozeModal, setSnoozeModal] = useState<{ show: boolean; subscription: Subscription | null }>({ show: false, subscription: null });
    const [shareModal, setShareModal] = useState<{ show: boolean; subscription: Subscription | null }>({ show: false, subscription: null });
    const [actionLoading, setActionLoading] = useState<{ [id: string]: 'snooze' | 'paid' | null }>({});
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [ratings, setRatings] = useState<{ [id: string]: number | null }>({});

    const handleRate = async (id: string, rating: number) => {
        const finalRating = rating === 0 ? null : rating;
        setRatings(prev => ({ ...prev, [id]: finalRating }));
        try {
            await subscriptionsAPI.update(id, { worth_it_rating: finalRating } as any);
        } catch {
            setRatings(prev => ({ ...prev, [id]: undefined as any }));
        }
    };

    const getRating = (sub: Subscription) => {
        if (ratings[sub.id] !== undefined) return ratings[sub.id];
        return sub.worth_it_rating;
    };

    const getAnnualCost = (sub: Subscription) => {
        const cycle = (sub.billing_cycle || '').toLowerCase();
        if (cycle === 'monthly') return sub.cost * 12;
        if (cycle === 'yearly') return sub.cost;
        if (cycle === 'quarterly') return sub.cost * 4;
        if (cycle === 'weekly') return sub.cost * 52;
        return sub.cost * 12;
    };

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleEditSuccess = () => {
        setEditingSubscription(null);
        onRefresh();
    };

    const handleSnooze = async (subscriptionId: string, days: number) => {
        setActionLoading(prev => ({ ...prev, [subscriptionId]: 'snooze' }));
        try {
            const updated = await subscriptionsAPI.snooze(subscriptionId, days);
            setSnoozeModal({ show: false, subscription: null });
            showToast(`Snoozed — next payment on ${formatDate(updated.next_billing_date, user)}`);
            onRefresh();
        } catch (error) {
            showToast('Failed to snooze subscription', 'error');
        } finally {
            setActionLoading(prev => ({ ...prev, [subscriptionId]: null }));
        }
    };

    const handleMarkAsPaid = async (subscriptionId: string) => {
        const sub = subscriptions.find(s => s.id === subscriptionId);
        if (!sub) return;
        setActionLoading(prev => ({ ...prev, [subscriptionId]: 'paid' }));
        try {
            const updated = await subscriptionsAPI.markAsPaid(subscriptionId);
            showToast(`${sub.service_name} marked as paid — next billing on ${formatDate(updated.next_billing_date, user)}`);
            onRefresh();
        } catch (error) {
            showToast('Failed to mark as paid', 'error');
        } finally {
            setActionLoading(prev => ({ ...prev, [subscriptionId]: null }));
        }
    };

    const handleShare = (subscription: Subscription) => {
        setShareModal({ show: true, subscription });
    };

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
            <div className="text-center py-16 bg-card rounded-2xl border border-dashed border-border/50">
                <div className="inline-flex p-5 bg-primary/8 rounded-2xl mb-5">
                    <Package className="w-10 h-10 text-primary/60" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">{t('common.no_subscriptions')}</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                    Transform the way you manage your expenses. Add your first subscription to get started.
                </p>
            </div>
        );
    }

    return (
        <div>
            {/* Toast notification */}
            {toast && (
                <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2 animate-in slide-in-from-bottom-3 duration-300 ${
                    toast.type === 'success'
                        ? 'bg-green-500 text-white'
                        : 'bg-red-500 text-white'
                }`}>
                    {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <X className="w-4 h-4" />}
                    {toast.message}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-xl font-bold text-foreground">{t('common.my_subscriptions')}</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        {t('common.managing')} <span className="text-primary font-semibold">{subscriptions.length}</span> {t('common.services')}
                    </p>
                </div>

                {/* View Toggle */}
                <div className="flex items-center p-1 bg-secondary/30 rounded-xl border border-border/40 self-start sm:self-auto">
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                            viewMode === 'grid'
                                ? 'bg-card text-primary shadow-sm'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <GridIcon className="w-3.5 h-3.5" />
                        {t('common.grid')}
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                            viewMode === 'list'
                                ? 'bg-card text-primary shadow-sm'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <List className="w-3.5 h-3.5" />
                        {t('common.list')}
                    </button>
                </div>
            </div>

            {/* Grid View */}
            {viewMode === 'grid' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                    {subscriptions.map((sub) => (
                        <div
                            key={sub.id}
                            className="group bg-card rounded-2xl border border-border/50 overflow-hidden hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 flex flex-col"
                        >
                            {/* Color bar + logo */}
                            <div className="h-2 w-full" style={{ backgroundColor: sub.color }} />
                            <div className="p-5 flex-1 flex flex-col">
                                {/* Top row */}
                                <div className="flex items-start gap-3 mb-4">
                                    <div
                                        className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 shadow-sm"
                                        style={{ backgroundColor: sub.color }}
                                    >
                                        {sub.logo}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-foreground truncate leading-tight">{sub.service_name}</h3>
                                        <div className="flex flex-wrap gap-1.5 mt-1">
                                            {sub.category && (
                                                <span className="text-[10px] font-semibold uppercase tracking-wider bg-secondary/60 text-muted-foreground px-2 py-0.5 rounded-full">
                                                    {t(`categories.${sub.category.toLowerCase()}`)}
                                                </span>
                                            )}
                                            {sub.is_trial && (
                                                <span className="text-[10px] font-semibold uppercase tracking-wider bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded-full border border-orange-500/20">
                                                    {t('common.trial')}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {/* Price */}
                                    <div className="text-right flex-shrink-0">
                                        <div className="text-xl font-black text-foreground leading-tight">{sub.cost}</div>
                                        <div className="text-[10px] font-medium text-muted-foreground">{sub.currency}</div>
                                    </div>
                                </div>

                                {/* Billing info */}
                                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3 pb-3 border-b border-border/30">
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5 text-primary/60" />
                                        <span className="font-medium">{sub.billing_cycle}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5 text-primary/60" />
                                        <span className="font-medium">{formatDate(sub.next_billing_date, user)}</span>
                                    </div>
                                    {(sub.billing_cycle || '').toLowerCase() === 'monthly' && (
                                        <div className="ml-auto text-[10px] text-muted-foreground/70 font-medium" title="Annual equivalent">
                                            {sub.currency} {getAnnualCost(sub).toFixed(0)}/yr
                                        </div>
                                    )}
                                </div>

                                {/* Worth-it rating */}
                                <div className="mb-4">
                                    <StarRating
                                        subId={sub.id}
                                        rating={getRating(sub)}
                                        onRate={handleRate}
                                    />
                                </div>

                                {/* Actions */}
                                <div className="mt-auto flex gap-2">
                                    <button
                                        onClick={() => setEditingSubscription(sub)}
                                        title="Edit"
                                        className="p-2 rounded-lg bg-secondary/40 hover:bg-primary/10 hover:text-primary text-muted-foreground transition-all"
                                    >
                                        <Edit className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        onClick={() => setSnoozeModal({ show: true, subscription: sub })}
                                        title="Snooze"
                                        disabled={actionLoading[sub.id] === 'snooze'}
                                        className="p-2 rounded-lg bg-secondary/40 hover:bg-blue-500/10 hover:text-blue-500 text-muted-foreground transition-all disabled:opacity-50"
                                    >
                                        {actionLoading[sub.id] === 'snooze'
                                            ? <Loader className="w-3.5 h-3.5 animate-spin" />
                                            : <Clock className="w-3.5 h-3.5" />
                                        }
                                    </button>
                                    <button
                                        onClick={() => handleMarkAsPaid(sub.id)}
                                        title="Mark as paid"
                                        disabled={!!actionLoading[sub.id]}
                                        className="p-2 rounded-lg bg-secondary/40 hover:bg-green-500/10 hover:text-green-500 text-muted-foreground transition-all disabled:opacity-50"
                                    >
                                        {actionLoading[sub.id] === 'paid'
                                            ? <Loader className="w-3.5 h-3.5 animate-spin" />
                                            : <CheckCircle className="w-3.5 h-3.5" />
                                        }
                                    </button>
                                    <button
                                        onClick={() => handleShare(sub)}
                                        title="Share"
                                        className="p-2 rounded-lg bg-secondary/40 hover:bg-primary/10 hover:text-primary text-muted-foreground transition-all"
                                    >
                                        <Share2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        onClick={() => onDelete(sub.id)}
                                        title="Delete"
                                        className="ml-auto p-2 rounded-lg bg-red-500/8 hover:bg-red-500/15 text-red-400 hover:text-red-500 transition-all"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
                <div className="space-y-2">
                    {subscriptions.map((sub) => (
                        <div
                            key={sub.id}
                            className="group bg-card rounded-xl border border-border/50 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all duration-200 overflow-hidden"
                        >
                            <div className="flex items-center gap-4 p-4">
                                <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{ backgroundColor: sub.color }} />
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm flex-shrink-0"
                                    style={{ backgroundColor: sub.color }}
                                >
                                    {sub.logo}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="font-bold text-foreground truncate">{sub.service_name}</h3>
                                        {sub.category && (
                                            <span className="text-[10px] font-semibold uppercase tracking-wider bg-secondary/60 text-muted-foreground px-2 py-0.5 rounded-full flex-shrink-0">
                                                {t(`categories.${sub.category.toLowerCase()}`)}
                                            </span>
                                        )}
                                        {sub.is_trial && (
                                            <span className="text-[10px] font-semibold uppercase tracking-wider bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded-full border border-orange-500/20 flex-shrink-0">
                                                {t('common.trial')}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {sub.billing_cycle}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {formatDate(sub.next_billing_date, user)}
                                        </span>
                                    </div>
                                </div>

                                <div className="text-right flex-shrink-0">
                                    <div className="text-lg font-black text-foreground">
                                        {sub.cost}
                                        <span className="text-xs font-medium text-muted-foreground ml-1">{sub.currency}</span>
                                    </div>
                                    <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{t('common.per_month_short')}</div>
                                </div>

                                <div className="flex items-center gap-1.5 flex-shrink-0 pl-4 border-l border-border/30">
                                    <button
                                        onClick={() => setSnoozeModal({ show: true, subscription: sub })}
                                        disabled={actionLoading[sub.id] === 'snooze'}
                                        className="p-2 rounded-lg text-muted-foreground hover:text-blue-500 hover:bg-blue-500/8 transition-all disabled:opacity-50"
                                        title="Snooze"
                                    >
                                        {actionLoading[sub.id] === 'snooze'
                                            ? <Loader className="w-4 h-4 animate-spin" />
                                            : <Clock className="w-4 h-4" />
                                        }
                                    </button>
                                    <button
                                        onClick={() => handleMarkAsPaid(sub.id)}
                                        disabled={!!actionLoading[sub.id]}
                                        className="p-2 rounded-lg text-muted-foreground hover:text-green-500 hover:bg-green-500/8 transition-all disabled:opacity-50"
                                        title="Mark as paid"
                                    >
                                        {actionLoading[sub.id] === 'paid'
                                            ? <Loader className="w-4 h-4 animate-spin" />
                                            : <CheckCircle className="w-4 h-4" />
                                        }
                                    </button>
                                    <button
                                        onClick={() => setEditingSubscription(sub)}
                                        className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all"
                                        title="Edit"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => onDelete(sub.id)}
                                        className="p-2 rounded-lg text-red-400 hover:text-red-500 hover:bg-red-500/10 transition-all"
                                        title="Cancel"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Edit Modal */}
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
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-card rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-border/60">
                        <div className="flex items-center justify-between mb-1">
                            <h3 className="text-lg font-bold text-foreground">Snooze Subscription</h3>
                            <button
                                onClick={() => setSnoozeModal({ show: false, subscription: null })}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="text-sm text-muted-foreground mb-5">
                            Postpone the next billing for <strong className="text-foreground">{snoozeModal.subscription.service_name}</strong>
                        </p>
                        <div className="space-y-2 mb-4">
                            {[7, 14, 30].map((days) => (
                                <button
                                    key={days}
                                    onClick={() => handleSnooze(snoozeModal.subscription!.id, days)}
                                    disabled={!!actionLoading[snoozeModal.subscription!.id]}
                                    className="w-full py-2.5 px-4 bg-secondary/40 hover:bg-primary/10 hover:text-primary border border-border/40 hover:border-primary/30 text-foreground rounded-xl transition-all text-sm font-medium text-left flex items-center justify-between disabled:opacity-50"
                                >
                                    <span>Snooze for {days} days</span>
                                    {actionLoading[snoozeModal.subscription!.id] === 'snooze' && (
                                        <Loader className="w-3.5 h-3.5 animate-spin" />
                                    )}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setSnoozeModal({ show: false, subscription: null })}
                            className="w-full py-2 px-4 bg-secondary/30 text-muted-foreground rounded-xl hover:bg-secondary/50 transition-all text-sm"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Share Modal */}
            {shareModal.show && shareModal.subscription && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-card rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-border/60">
                        <div className="flex items-center justify-between mb-1">
                            <h3 className="text-lg font-bold text-foreground">Share Subscription</h3>
                            <button
                                onClick={() => setShareModal({ show: false, subscription: null })}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4">
                            Share <strong className="text-foreground">{shareModal.subscription.service_name}</strong> for split costs
                        </p>
                        <div className="bg-secondary/30 rounded-xl p-3 mb-4 border border-border/30">
                            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1.5">Shareable Link</p>
                            <p className="text-xs text-foreground font-mono break-all leading-relaxed">
                                {generateShareLink(shareModal.subscription)}
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(generateShareLink(shareModal.subscription!));
                                showToast('Link copied to clipboard!');
                                setShareModal({ show: false, subscription: null });
                            }}
                            className="w-full py-2.5 px-4 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl transition-all font-semibold text-sm mb-2"
                        >
                            Copy Link
                        </button>
                        <button
                            onClick={() => setShareModal({ show: false, subscription: null })}
                            className="w-full py-2 px-4 bg-secondary/30 text-muted-foreground rounded-xl hover:bg-secondary/50 transition-all text-sm"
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
