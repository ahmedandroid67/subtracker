import React from 'react';
import { CreditCard, TrendingUp, Calculator, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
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
    const yearlyTotal = monthlyTotal * 12;
    const averagePerSub = activeCount > 0 ? monthlyTotal / activeCount : 0;

    const stats = [
        {
            title: t('stats.active_subscriptions'),
            value: activeCount.toString(),
            unit: '',
            subtitle: t('stats.being_tracked'),
            icon: CreditCard,
            gradient: 'from-blue-500/10 via-blue-500/5 to-transparent',
            accent: 'text-blue-500',
            trend: '+2.4%',
            trendUp: true,
        },
        {
            title: t('stats.monthly_spending'),
            value: monthlyTotal.toFixed(2),
            unit: currency,
            subtitle: t('stats.current_month'),
            icon: Activity,
            gradient: 'from-purple-500/10 via-purple-500/5 to-transparent',
            accent: 'text-purple-500',
            trend: '-1.2%',
            trendUp: false,
        },
        {
            title: t('stats.yearly_total'),
            value: yearlyTotal.toFixed(0),
            unit: currency,
            subtitle: t('stats.projected_annual'),
            icon: TrendingUp,
            gradient: 'from-pink-500/10 via-pink-500/5 to-transparent',
            accent: 'text-pink-500',
            trend: '+5.0%',
            trendUp: true,
        },
        {
            title: t('stats.average_per_sub'),
            value: averagePerSub.toFixed(2),
            unit: currency,
            subtitle: t('stats.per_month'),
            icon: Calculator,
            gradient: 'from-orange-500/10 via-orange-500/5 to-transparent',
            accent: 'text-orange-500',
            trend: 'Stable',
            trendUp: true,
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                    <div
                        key={index}
                        className="group relative bg-card card-hover p-7 overflow-hidden border border-border/40"
                    >
                        {/* Gradient Underlay */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-100`} />

                        {/* Pattern Overlay */}
                        <div className="absolute top-0 right-0 w-32 h-32 text-foreground/5 opacity-40 bg-pattern -translate-y-8 translate-x-8 rotate-12" />

                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-6">
                                <div className={`p-3 rounded-2xl bg-card border border-border/50 shadow-sm group-hover:scale-110 transition-transform duration-500`}>
                                    <Icon className={`w-6 h-6 ${stat.accent}`} />
                                </div>
                                <div className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${stat.trend === 'Stable'
                                        ? 'bg-slate-100 text-slate-500'
                                        : stat.trendUp
                                            ? 'bg-emerald-500/10 text-emerald-500'
                                            : 'bg-rose-500/10 text-rose-500'
                                    }`}>
                                    {stat.trend !== 'Stable' && (stat.trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />)}
                                    {stat.trend}
                                </div>
                            </div>

                            <h3 className="text-muted-foreground font-semibold text-xs uppercase tracking-widest mb-2">{stat.title}</h3>

                            <div className="flex items-baseline gap-2 mb-2">
                                <p className="text-4xl font-black text-foreground tracking-tighter transition-all">
                                    {stat.value}
                                </p>
                                <span className="text-sm font-bold text-muted-foreground/60">
                                    {stat.unit}
                                </span>
                            </div>

                            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 opacity-70">
                                <span className={`w-1.5 h-1.5 rounded-full ${stat.accent.replace('text-', 'bg-')}`} />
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
