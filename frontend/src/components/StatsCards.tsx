import React from 'react';
import { DollarSign, CreditCard, TrendingUp, Calculator } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StatsCardsProps {
    monthlyTotal: number;
    currency: string;
    activeCount: number;
    upcomingCount: number;
}

const StatsCards: React.FC<StatsCardsProps> = ({
    monthlyTotal,
    currency,
    activeCount,
}) => {
    const { t } = useTranslation();
    // Calculate yearly total (12 months projection)
    const yearlyTotal = monthlyTotal * 12;

    // Calculate average per subscription
    const averagePerSub = activeCount > 0 ? monthlyTotal / activeCount : 0;

    const stats = [
        {
            title: t('stats.active_subscriptions'),
            value: activeCount.toString(),
            subtitle: t('stats.being_tracked'),
            icon: CreditCard,
            color: 'bg-gradient-to-br from-blue-500 to-blue-600',
            iconBg: 'bg-blue-100',
            iconColor: 'text-blue-600',
        },
        {
            title: t('stats.monthly_spending'),
            value: `${monthlyTotal.toFixed(2)} ${currency}`,
            subtitle: t('stats.current_month'),
            icon: DollarSign,
            color: 'bg-gradient-to-br from-purple-500 to-purple-600',
            iconBg: 'bg-purple-100',
            iconColor: 'text-purple-600',
        },
        {
            title: t('stats.yearly_total'),
            value: `${yearlyTotal.toFixed(0)} ${currency}`,
            subtitle: t('stats.projected_annual'),
            icon: TrendingUp,
            color: 'bg-gradient-to-br from-green-500 to-green-600',
            iconBg: 'bg-green-100',
            iconColor: 'text-green-600',
        },
        {
            title: t('stats.average_per_sub'),
            value: `${averagePerSub.toFixed(2)} ${currency}`,
            subtitle: t('stats.per_month'),
            icon: Calculator,
            color: 'bg-gradient-to-br from-orange-500 to-orange-600',
            iconBg: 'bg-orange-100',
            iconColor: 'text-orange-600',
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                    <div
                        key={index}
                        className="group relative bg-card rounded-[2rem] p-8 shadow-xl hover:shadow-2xl dark:shadow-black/20 border border-border/50 transition-all duration-500 hover:-translate-y-2 overflow-hidden"
                    >
                        {/* Background Decor */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-16 translate-x-16 blur-2xl group-hover:bg-primary/10 transition-colors" />

                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-6">
                                <div className={`${stat.iconBg.replace('bg-', 'bg-').replace('100', '10')} dark:bg-opacity-10 p-4 rounded-2xl group-hover:scale-110 transition-transform duration-500`}>
                                    <Icon className={`w-7 h-7 ${stat.iconColor}`} />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-muted-foreground font-bold text-sm uppercase tracking-widest mb-2">{stat.title}</h3>
                                <div className="flex items-baseline gap-2">
                                    <p className="text-3xl font-black text-foreground mb-1 tracking-tight">
                                        {stat.value.split(' ')[0]}
                                    </p>
                                    <span className="text-sm font-bold text-muted-foreground">
                                        {stat.value.split(' ')[1] || ''}
                                    </span>
                                </div>
                                <p className="text-xs font-bold text-muted-foreground flex items-center gap-1 opacity-70">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                                    {stat.subtitle}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default StatsCards;
