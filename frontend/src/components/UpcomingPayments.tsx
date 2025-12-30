import React from 'react';
import type { Subscription } from '../types';
import { Calendar, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface UpcomingPaymentsProps {
    subscriptions: Subscription[];
}

const UpcomingPayments: React.FC<UpcomingPaymentsProps> = ({ subscriptions }) => {
    const { t, i18n } = useTranslation();

    const getDaysUntil = (date: string): number => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const nextBilling = new Date(date);
        nextBilling.setHours(0, 0, 0, 0);
        const diffTime = nextBilling.getTime() - today.getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const getDaysText = (days: number): string => {
        if (days === 0) return t('common.today');
        if (days === 1) return t('common.tomorrow');
        return t('common.in_days', { count: days });
    };

    const getUrgencyColor = (days: number): string => {
        if (days <= 1) return 'bg-red-500/10 border-red-500/30 text-red-500';
        if (days <= 3) return 'bg-orange-500/10 border-orange-500/30 text-orange-500';
        if (days <= 7) return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500';
        return 'bg-green-500/10 border-green-500/30 text-green-500';
    };

    const formatDate = (date: string): string => {
        return new Date(date).toLocaleDateString(i18n.language, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-primary/10 rounded-xl">
                        <Calendar className="w-6 h-6 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold text-foreground">{t('common.upcoming')}</h2>
                </div>
                <span className="bg-primary/10 text-primary text-xs font-bold px-4 py-1.5 rounded-full border border-primary/20">
                    {t('common.next_30_days')}
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subscriptions.map((sub) => {
                    const daysUntil = getDaysUntil(sub.next_billing_date);
                    return (
                        <div
                            key={sub.id}
                            className={`group rounded-2xl border transition-all duration-300 hover:scale-[1.02] p-4 ${getUrgencyColor(
                                daysUntil
                            )}`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    {/* Logo */}
                                    <div
                                        className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-lg transform group-hover:rotate-6 transition-transform flex-shrink-0"
                                        style={{ backgroundColor: sub.color }}
                                    >
                                        {sub.logo}
                                    </div>

                                    {/* Details */}
                                    <div className="min-w-0">
                                        <div className="flex items-center space-x-2 truncate">
                                            <h3 className="font-bold text-foreground truncate">{sub.service_name}</h3>
                                            {sub.is_trial && (
                                                <span className="bg-orange-500/10 text-orange-500 text-[10px] font-black px-2 py-0.5 rounded border border-orange-500/20 uppercase tracking-wider flex-shrink-0">
                                                    {t('common.trial')}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm font-medium">
                                            <span className="text-foreground">
                                                {sub.cost} {sub.currency}
                                            </span>
                                            <span className="opacity-70">{formatDate(sub.next_billing_date)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Days Until */}
                                <div className="text-right flex-shrink-0 ml-2">
                                    <div className="flex items-center justify-end space-x-2 mb-1">
                                        <Clock className="w-4 h-4 opacity-70" />
                                        <span className="font-bold">{getDaysText(daysUntil)}</span>
                                    </div>
                                    <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest block">{sub.billing_cycle}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {subscriptions.length === 0 && (
                    <div className="col-span-full py-12 text-center">
                        <p className="text-muted-foreground">{t('common.no_upcoming')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UpcomingPayments;
