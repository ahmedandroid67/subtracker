import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { analyticsAPI } from '../services/api';
import { Loader, TrendingUp, BarChart3 } from 'lucide-react';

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
            <div className="card h-full flex items-center justify-center py-16 min-h-[440px]">
                <Loader className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    if (!hasData || data.length === 0) {
        return (
            <div className="card h-full flex flex-col items-center justify-center py-16 px-8 text-center min-h-[440px]">
                <div className="p-4 bg-muted/20 rounded-full mb-6 text-muted-foreground">
                    <BarChart3 className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-black heading-premium mb-3">Spending Trends</h3>
                <p className="text-muted-foreground font-medium max-w-[240px]">
                    No data available. Add subscriptions to see spending trends.
                </p>
            </div>
        );
    }

    const avgSpending = data.reduce((acc, item) => acc + item.spending, 0) / data.length;
    const latestSpending = data[data.length - 1]?.spending || 0;

    return (
        <div className="card p-8 h-full bg-white dark:bg-card shadow-premium border border-border/40">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-primary/10 rounded-xl">
                        <TrendingUp className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black heading-premium tracking-tight">Spending Trends</h2>
                        <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">Last 12 Months</p>
                    </div>
                </div>
            </div>

            <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorSpending" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                        <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 600 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 600 }}
                            dx={-10}
                            tickFormatter={(value) => `${value}`}
                        />
                        <Tooltip
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    return (
                                        <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-white/10 backdrop-blur-xl">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                                                {payload[0].payload.month} {payload[0].payload.year}
                                            </p>
                                            <p className="text-lg font-black">
                                                {Number(payload[0].value).toFixed(2)} <span className="text-xs text-slate-400">{homeCurrency}</span>
                                            </p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="spending"
                            stroke="hsl(var(--primary))"
                            strokeWidth={4}
                            fillOpacity={1}
                            fill="url(#colorSpending)"
                            dot={{ stroke: 'hsl(var(--primary))', strokeWidth: 3, r: 4, fill: '#fff' }}
                            activeDot={{ r: 8, strokeWidth: 0, fill: 'hsl(var(--primary))' }}
                            animationDuration={1500}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Summary Highlights */}
            <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="relative group bg-slate-50 dark:bg-primary/5 border border-slate-200/60 dark:border-primary/10 rounded-2xl p-5 hover:bg-slate-100/50 transition-all cursor-default">
                    <p className="text-[10px] text-muted-foreground mb-1 font-black uppercase tracking-widest">Monthly Average</p>
                    <p className="text-2xl font-black text-foreground">
                        {avgSpending.toFixed(2)} <span className="text-xs text-muted-foreground uppercase">{homeCurrency}</span>
                    </p>
                    <div className="absolute right-4 bottom-4 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <BarChart3 className="w-4 h-4 text-primary" />
                    </div>
                </div>
                <div className="relative group bg-slate-50 dark:bg-primary/5 border border-slate-200/60 dark:border-primary/10 rounded-2xl p-5 hover:bg-slate-100/50 transition-all cursor-default">
                    <p className="text-[10px] text-muted-foreground mb-1 font-black uppercase tracking-widest">This Month</p>
                    <p className="text-2xl font-black text-foreground">
                        {latestSpending.toFixed(2)} <span className="text-xs text-muted-foreground uppercase">{homeCurrency}</span>
                    </p>
                    <div className="absolute right-4 bottom-4 w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-emerald-500" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SpendingTrends;
