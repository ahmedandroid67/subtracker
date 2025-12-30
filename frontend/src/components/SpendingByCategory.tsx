import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { analyticsAPI } from '../services/api';
import type { CategoryBreakdown } from '../types';
import { Loader, PieChart as PieIcon, TrendingUp } from 'lucide-react';

interface SpendingByCategoryProps {
    homeCurrency: string;
}

const COLORS = [
    'hsl(262, 83%, 58%)', // Primary Purple
    'hsl(320, 70%, 60%)', // Pink
    'hsl(199, 89%, 61%)', // Blue
    'hsl(166, 76%, 66%)', // Teal
    'hsl(25, 95%, 61%)',  // Orange
    'hsl(0, 84%, 60%)',   // Red
];

const SpendingByCategory: React.FC<SpendingByCategoryProps> = ({ homeCurrency }) => {
    const [data, setData] = useState<CategoryBreakdown[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const categoryData = await analyticsAPI.getByCategory();
                setData(categoryData);
                const sum = categoryData.reduce((acc, item) => acc + item.total, 0);
                setTotal(sum);
            } catch (error) {
                console.error('Error fetching category data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="card h-full flex items-center justify-center min-h-[440px]">
                <Loader className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="card h-full flex flex-col items-center justify-center py-16 px-8 text-center min-h-[440px]">
                <div className="p-4 bg-muted/20 rounded-full mb-6 text-muted-foreground">
                    <PieIcon className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-black heading-premium mb-3">No Spending Data</h3>
                <p className="text-muted-foreground font-medium max-w-[240px]">
                    Add some subscriptions to see your category breakdown.
                </p>
            </div>
        );
    }

    return (
        <div className="card p-8 h-full bg-white dark:bg-card shadow-premium border border-border/40">
            <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-primary/10 rounded-xl">
                        <PieIcon className="w-6 h-6 text-primary" />
                    </div>
                    <h2 className="text-2xl font-black heading-premium tracking-tight">Spending Breakdown</h2>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-500 bg-emerald-500/10 px-3 py-1.5 rounded-full text-xs font-bold border border-emerald-500/20">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Live
                </div>
            </div>

            <div className="flex flex-col lg:flex-row items-center gap-10">
                {/* Donut Chart with Overlay */}
                <div className="relative w-[240px] h-[240px] flex-shrink-0">
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] mb-1">Total</p>
                        <p className="text-4xl font-black heading-premium tracking-tighter">
                            {total.toFixed(0)}
                        </p>
                        <p className="text-xs font-bold text-primary opacity-80 mt-1">{homeCurrency}/mo</p>
                    </div>

                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data as any}
                                cx="50%"
                                cy="50%"
                                innerRadius={75}
                                outerRadius={100}
                                paddingAngle={6}
                                dataKey="total"
                                stroke="none"
                                animationBegin={200}
                                animationDuration={1200}
                                animationEasing="ease-out"
                            >
                                {data.map((_, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={COLORS[index % COLORS.length]}
                                        className="outline-none filter hover:brightness-110 group transition-all duration-300"
                                        style={{
                                            filter: `drop-shadow(0 0 8px ${COLORS[index % COLORS.length]}40)`
                                        }}
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value: any) => `${(value || 0).toFixed(2)} ${homeCurrency}`}
                                contentStyle={{
                                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '16px',
                                    boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                                    color: '#fff',
                                    padding: '12px 16px',
                                }}
                                itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                                labelStyle={{ display: 'none' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Category List */}
                <div className="flex-1 space-y-6 w-full">
                    {data.sort((a, b) => b.total - a.total).slice(0, 5).map((category, index) => {
                        const percentage = (category.total / total) * 100;
                        const color = COLORS[index % COLORS.length];
                        return (
                            <div key={category.category} className="group">
                                <div className="flex items-center justify-between mb-2.5">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-1.5 h-6 rounded-full"
                                            style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}60` }}
                                        />
                                        <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                                            {category.category}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-muted-foreground">{percentage.toFixed(0)}%</span>
                                        <span className="text-sm font-black text-foreground">
                                            {category.total.toFixed(2)} <span className="text-[10px] text-muted-foreground">{homeCurrency}</span>
                                        </span>
                                    </div>
                                </div>
                                <div className="progress-bg bg-muted/30">
                                    <div
                                        className="progress-fill shadow-sm"
                                        style={{
                                            width: `${percentage}%`,
                                            backgroundColor: color,
                                            boxShadow: `0 0 12px ${color}30`
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default SpendingByCategory;
