import React from 'react';
import { DollarSign, CreditCard, TrendingUp, Calculator } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StatsCardsProps {
    monthlyTotal: number;
    currency: string;
    activeCount: number;
    upcomingCount: number;
}

const StatsCards: React.FC<StatsCardsProps> = ({ monthlyTotal, currency, activeCount }) => {
    const { t } = useTranslation();
    const yearlyTotal = monthlyTotal * 12;
    const averagePerSub = activeCount > 0 ? monthlyTotal / activeCount : 0;

    const stats = [
        {
            title: t('stats.active_subscriptions'),
            value: activeCount.toString(),
            unit: '',
            subtitle: t('stats.being_tracked'),
            icon: CreditCard,
            barClass: 'stat-bar-blue',
            iconColor: 'text-blue-500',
            iconBg: 'bg-blue-500/10',
            valueColor: 'text-blue-600 dark:text-blue-400',
        },
        {
            title: t('stats.monthly_spending'),
            value: monthlyTotal.toFixed(2),
            unit: currency,
            subtitle: t('stats.current_month'),
            icon: DollarSign,
            barClass: 'stat-bar-purple',
            iconColor: 'text-violet-500',
            iconBg: 'bg-violet-500/10',
            valueColor: 'text-violet-600 dark:text-violet-400',
        },
        {
            title: t('stats.yearly_total'),
            value: yearlyTotal.toFixed(0),
            unit: currency,
            subtitle: t('stats.projected_annual'),
            icon: TrendingUp,
            barClass: 'stat-bar-green',
            iconColor: 'text-emerald-500',
            iconBg: 'bg-emerald-500/10',
            valueColor: 'text-emerald-600 dark:text-emerald-400',
        },
        {
            title: t('stats.average_per_sub'),
            value: averagePerSub.toFixed(2),
            unit: currency,
            subtitle: t('stats.per_month'),
            icon: Calculator,
            barClass: 'stat-bar-orange',
            iconColor: 'text-orange-500',
            iconBg: 'bg-orange-500/10',
            valueColor: 'text-orange-600 dark:text-orange-400',
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                    <div
                        key={index}
                        className="group relative bg-card rounded-2xl border border-border/60 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                        style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}
                    >
                        {/* Gradient top bar */}
                        <div className={`h-1 w-full ${stat.barClass}`} />

                        <div className="p-6">
                            <div className="flex items-center justify-between mb-5">
                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{stat.title}</p>
                                <div className={`p-2.5 rounded-xl ${stat.iconBg} group-hover:scale-110 transition-transform duration-300`}>
                                    <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                                </div>
                            </div>

                            <div className="flex items-baseline gap-1.5">
                                <span className={`text-3xl font-black tracking-tight ${stat.valueColor}`}>
                                    {stat.value}
                                </span>
                                {stat.unit && (
                                    <span className="text-sm font-bold text-muted-foreground">{stat.unit}</span>
                                )}
                            </div>

                            <p className="mt-1.5 text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${stat.iconBg.replace('/10', '')} ${stat.iconColor}`}
                                    style={{ background: 'currentColor' }} />
                                {stat.subtitle}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default StatsCards;
