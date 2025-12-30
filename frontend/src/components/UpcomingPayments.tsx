import React from 'react';
import type { Subscription } from '../types';
import { Calendar, Clock, AlertCircle } from 'lucide-react';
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

    const getProgress = (days: number, billingCycle: string): number => {
        let totalDays = 30;
        if (billingCycle === 'Weekly') totalDays = 7;
        if (billingCycle === 'Yearly') totalDays = 365;
        const progress = ((totalDays - days) / totalDays) * 100;
        return Math.min(Math.max(progress, 0), 100);
    };

    const formatDate = (date: string): string => {
        return new Date(date).toLocaleDateString(i18n.language, {
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="w-full bg-slate-50 dark:bg-primary/5 rounded-[2.5rem] p-8 md:p-10 border border-slate-200/60 dark:border-primary/10 mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
                <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-white dark:bg-card rounded-2xl shadow-premium border border-border/50">
                        <Calendar className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black heading-premium tracking-tight">{t('common.upcoming')}</h2>
                        <p className="text-sm text-muted-foreground font-medium">{t('common.next_30_days')}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 bg-white dark:bg-card px-5 py-2.5 rounded-2xl border border-border/50 shadow-sm text-sm font-bold text-foreground">
                    <Clock className="w-4 h-4 text-primary" />
                    {subscriptions.length} {t('common.subscriptions', { count: subscriptions.length })}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subscriptions.map((sub) => {
                    const daysUntil = getDaysUntil(sub.next_billing_date);
                    const progress = getProgress(daysUntil, sub.billing_cycle);
                    const isUrgent = daysUntil <= 3;

                    return (
                        <div
                            key={sub.id}
                            className="group relative bg-white dark:bg-card/60 backdrop-blur-sm rounded-[2rem] border border-border/50 p-6 shadow-premium card-hover overflow-hidden"
                        >
                            {/* Service Color Accent Bar */}
                            <div
                                className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-12 rounded-r-full"
                                style={{ backgroundColor: sub.color }}
                            />

                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div
                                        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-xl transform group-hover:rotate-6 transition-transform duration-500"
                                        style={{ backgroundColor: sub.color }}
                                    >
                                        {sub.logo}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="font-bold text-lg text-foreground truncate">{sub.service_name}</h3>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            {isUrgent && (
                                                <div className="flex items-center gap-1 text-rose-500 font-bold text-[10px] uppercase tracking-wider badge-pulse bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                                                    <AlertCircle className="w-2.5 h-2.5" />
                                                    {t('common.urgent')}
                                                </div>
                                            )}
                                            {sub.is_trial && (
                                                <span className="bg-orange-500/10 text-orange-500 text-[10px] font-black px-2 py-0.5 rounded-full border border-orange-500/20 uppercase tracking-wider">
                                                    {t('common.trial')}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-black text-foreground">{sub.cost} <span className="text-xs text-muted-foreground">{sub.currency}</span></p>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{sub.billing_cycle}</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-xs font-bold">
                                    <span className="text-muted-foreground">{formatDate(sub.next_billing_date)}</span>
                                    <span className={isUrgent ? 'text-rose-500' : 'text-primary'}>
                                        {getDaysText(daysUntil)}
                                    </span>
                                </div>

                                <div className="progress-bg">
                                    <div
                                        className={`progress-fill ${isUrgent ? 'bg-rose-500' : 'bg-primary'}`}
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    );
                })}
                {subscriptions.length === 0 && (
                    <div className="col-span-full py-16 text-center border-2 border-dashed border-border/50 rounded-[2rem]">
                        <p className="text-muted-foreground font-medium">{t('common.no_upcoming')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UpcomingPayments;
