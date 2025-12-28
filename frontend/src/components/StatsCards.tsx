import React from 'react';
import { DollarSign, CreditCard, TrendingUp, Calculator } from 'lucide-react';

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
    upcomingCount,
}) => {
    // Calculate yearly total (12 months projection)
    const yearlyTotal = monthlyTotal * 12;

    // Calculate average per subscription
    const averagePerSub = activeCount > 0 ? monthlyTotal / activeCount : 0;

    const stats = [
        {
            title: 'Active Subscriptions',
            value: activeCount.toString(),
            subtitle: 'Being tracked',
            icon: CreditCard,
            color: 'bg-gradient-to-br from-blue-500 to-blue-600',
            iconBg: 'bg-blue-100',
            iconColor: 'text-blue-600',
        },
        {
            title: 'Monthly Spending',
            value: `${monthlyTotal.toFixed(2)} ${currency}`,
            subtitle: 'Current month',
            icon: DollarSign,
            color: 'bg-gradient-to-br from-purple-500 to-purple-600',
            iconBg: 'bg-purple-100',
            iconColor: 'text-purple-600',
        },
        {
            title: 'Yearly Total',
            value: `${yearlyTotal.toFixed(0)} ${currency}`,
            subtitle: 'Projected annual cost',
            icon: TrendingUp,
            color: 'bg-gradient-to-br from-green-500 to-green-600',
            iconBg: 'bg-green-100',
            iconColor: 'text-green-600',
        },
        {
            title: 'Average / Sub',
            value: `${averagePerSub.toFixed(2)} ${currency}`,
            subtitle: 'Per month',
            icon: Calculator,
            color: 'bg-gradient-to-br from-orange-500 to-orange-600',
            iconBg: 'bg-orange-100',
            iconColor: 'text-orange-600',
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                    <div
                        key={index}
                        className="bg-white dark:bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-lg dark:shadow-gray-900/50 p-6 hover:shadow-xl dark:hover:shadow-gray-900/70 transition-all duration-300 transform hover:-translate-y-1 border border-transparent dark:border-gray-700/50"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={`${stat.iconBg} dark:bg-opacity-20 p-3 rounded-lg`}>
                                <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                            </div>
                        </div>
                        <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-1">{stat.title}</h3>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">{stat.subtitle}</p>
                    </div>
                );
            })}
        </div>
    );
};

export default StatsCards;
