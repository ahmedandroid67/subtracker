import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { analyticsAPI } from '../services/api';
import { Loader, TrendingUp, TrendingDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SpendingTrendsProps {
    homeCurrency: string;
    hasData: boolean;
}

interface TrendData {
    month: string;
    year: number;
    spending: number;
    forecast?: number;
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
            <div className="flex items-center justify-center min-h-[320px]">
                <Loader className="w-7 h-7 text-primary animate-spin" />
            </div>
        );
    }

    if (!hasData || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 min-h-[200px]">
                <div className="p-4 bg-primary/8 rounded-2xl mb-4">
                    <TrendingUp className="w-8 h-8 text-primary/50" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-1">{t('dashboard.spending_trends')}</h3>
                <p className="text-sm text-muted-foreground text-center max-w-[200px]">
                    {t('dashboard.no_data')} {t('dashboard.add_subs_to_see_trends')}
                </p>
            </div>
        );
    }

    const avgSpending = data.reduce((acc, item) => acc + item.spending, 0) / data.length;
    const latestSpending = data[data.length - 1]?.spending || 0;
    const trend = data.length >= 2 ? latestSpending - data[data.length - 2].spending : 0;

    // Build a simple forecast: use 3-month rolling average projected to next month label
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const lastItem = data[data.length - 1];
    const lastMonthIdx = MONTHS.indexOf(lastItem?.month);
    const forecastMonthLabel = lastMonthIdx >= 0 ? MONTHS[(lastMonthIdx + 1) % 12] : 'Next';
    const window3 = data.slice(-3);
    const forecastValue = window3.length > 0
        ? Math.round(window3.reduce((s, d) => s + d.spending, 0) / window3.length)
        : latestSpending;

    const chartData: TrendData[] = [
        ...data,
        { month: forecastMonthLabel, year: lastItem?.year || 0, spending: 0, forecast: forecastValue },
    ];

    const trendUp = trend > 0;

    return (
        <div>
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-primary/10 rounded-xl">
                        <TrendingUp className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-foreground">{t('dashboard.spending_trends')}</h3>
                        <p className="text-xs text-muted-foreground">{t('dashboard.monthly_spending_desc')}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {trend !== 0 && (
                        <span className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                            trendUp ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'
                        }`}>
                            {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {trend > 0 ? '+' : ''}{trend.toFixed(0)} {homeCurrency}
                        </span>
                    )}
                    <span className="text-[10px] text-muted-foreground/60 bg-secondary/30 px-2 py-0.5 rounded-full font-medium">
                        Forecast →
                    </span>
                </div>
            </div>

            <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} vertical={false} />
                    <XAxis
                        dataKey="month"
                        stroke="hsl(var(--muted-foreground))"
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) => `${v}`}
                    />
                    <Tooltip
                        formatter={(value: number | undefined, name: string) => {
                            if (!value) return null;
                            return [`${(value).toFixed(2)} ${homeCurrency}`, name === 'forecast' ? '📈 Forecast' : t('dashboard.spending')];
                        }}
                        contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '10px',
                            fontSize: '12px',
                            color: 'hsl(var(--foreground))',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                        }}
                        itemStyle={{ color: '#8b5cf6', fontWeight: 600 }}
                        labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: 4 }}
                        cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 1 }}
                    />
                    <ReferenceLine
                        y={avgSpending}
                        stroke="hsl(var(--muted-foreground))"
                        strokeDasharray="5 3"
                        strokeOpacity={0.4}
                        label={{ value: 'avg', position: 'right', fontSize: 9, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="spending"
                        stroke="#8b5cf6"
                        strokeWidth={2.5}
                        fill="url(#spendingGradient)"
                        dot={{ fill: '#8b5cf6', strokeWidth: 0, r: 3 }}
                        activeDot={{ r: 5, fill: '#8b5cf6', stroke: 'hsl(var(--card))', strokeWidth: 2 }}
                        connectNulls={false}
                    />
                    <Area
                        type="monotone"
                        dataKey="forecast"
                        stroke="#6366f1"
                        strokeWidth={2}
                        strokeDasharray="5 4"
                        fill="url(#forecastGradient)"
                        dot={{ fill: '#6366f1', strokeWidth: 2, r: 4, stroke: 'hsl(var(--card))' }}
                        activeDot={{ r: 5, fill: '#6366f1', stroke: 'hsl(var(--card))', strokeWidth: 2 }}
                        connectNulls={false}
                    />
                </AreaChart>
            </ResponsiveContainer>

            <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="bg-secondary/20 border border-border/40 rounded-xl p-3">
                    <p className="text-[10px] text-muted-foreground mb-1 font-semibold uppercase tracking-wider">{t('dashboard.monthly_average')}</p>
                    <p className="text-lg font-bold text-foreground">
                        {avgSpending.toFixed(0)}<span className="text-sm font-medium text-muted-foreground ml-1">{homeCurrency}</span>
                    </p>
                </div>
                <div className="bg-secondary/20 border border-border/40 rounded-xl p-3">
                    <p className="text-[10px] text-muted-foreground mb-1 font-semibold uppercase tracking-wider">{t('dashboard.this_month')}</p>
                    <p className="text-lg font-bold text-foreground">
                        {latestSpending.toFixed(0)}<span className="text-sm font-medium text-muted-foreground ml-1">{homeCurrency}</span>
                    </p>
                </div>
                <div className="bg-secondary/20 border border-border/40 rounded-xl p-3">
                    <p className="text-[10px] text-muted-foreground mb-1 font-semibold uppercase tracking-wider">Forecast</p>
                    <p className={`text-lg font-bold ${forecastValue > latestSpending ? 'text-red-500' : 'text-green-500'}`}>
                        {forecastValue}<span className="text-sm font-medium text-muted-foreground ml-1">{homeCurrency}</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SpendingTrends;
