import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { analyticsAPI } from '../services/api';
import { Loader } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SpendingTrendsProps {
    homeCurrency: string;
    hasData: boolean;
}

interface TrendData {
    month: string;
    year: number;
    spending: number;
}

const SpendingTrends: React.FC<SpendingTrendsProps> = ({ homeCurrency, hasData }) => {
    const { t } = useTranslation();
    const [data, setData] = useState<TrendData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTrends = async () => {
            try {
                const trendData = await analyticsAPI.getTrends();
                setData(trendData);
            } catch (error) {
                console.error('Error fetching trend data:', error);
            } finally {
                setLoading(false);
            }
        };

        if (hasData) {
            fetchTrends();
        } else {
            setLoading(false);
        }
    }, [hasData]);

    if (loading) {
        return (
            <div className="card h-full flex items-center justify-center py-12">
                <Loader className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    if (!hasData || data.length === 0) {
        return (
            <div className="card h-full flex flex-col items-center justify-center py-12">
                <h3 className="text-xl font-bold text-foreground mb-4">{t('dashboard.spending_trends')}</h3>
                <p className="text-muted-foreground text-center">
                    {t('dashboard.no_data')} {t('dashboard.add_subs_to_see_trends')}
                </p>
            </div>
        );
    }

    const avgSpending = data.reduce((acc, item) => acc + item.spending, 0) / data.length;
    const latestSpending = data[data.length - 1]?.spending || 0;

    return (
        <div className="card h-full">
            <h3 className="text-xl font-bold text-foreground mb-2">{t('dashboard.spending_trends')}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t('dashboard.monthly_spending_desc')}</p>

            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                    <XAxis
                        dataKey="month"
                        stroke="#9ca3af"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis
                        stroke="#9ca3af"
                        style={{ fontSize: '12px' }}
                        tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip
                        formatter={(value: number | undefined) => [`${(value || 0).toFixed(2)} ${homeCurrency}`, t('dashboard.spending')]}
                        contentStyle={{
                            backgroundColor: 'rgba(31, 41, 55, 0.95)',
                            border: 'none',
                            borderRadius: '8px',
                            color: '#fff',
                        }}
                        labelStyle={{ color: '#9ca3af' }}
                    />
                    <Line
                        type="monotone"
                        dataKey="spending"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                </LineChart>
            </ResponsiveContainer>

            {/* Summary */}
            <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-xl p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">{t('dashboard.monthly_average')}</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">
                        {avgSpending.toFixed(2)} {homeCurrency}
                    </p>
                </div>
                <div className="bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-xl p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">{t('dashboard.this_month')}</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">
                        {latestSpending.toFixed(2)} {homeCurrency}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SpendingTrends;
