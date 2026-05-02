import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { analyticsAPI } from '../services/api';
import type { CategoryBreakdown } from '../types';
import { Loader, PieChart as PieChartIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SpendingByCategoryProps {
    homeCurrency: string;
}

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#f97316'];

const SpendingByCategory: React.FC<SpendingByCategoryProps> = ({ homeCurrency }) => {
    const { t } = useTranslation();
    const [data, setData] = useState<CategoryBreakdown[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [activeIndex, setActiveIndex] = useState<number | null>(null);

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
            <div className="flex items-center justify-center min-h-[320px]">
                <Loader className="w-7 h-7 text-primary animate-spin" />
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 min-h-[200px]">
                <div className="p-4 bg-primary/8 rounded-2xl mb-4">
                    <PieChartIcon className="w-8 h-8 text-primary/50" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-1">{t('dashboard.spending_by_category')}</h3>
                <p className="text-sm text-muted-foreground text-center max-w-[200px]">
                    {t('dashboard.no_data')} {t('dashboard.add_subs_to_see_data')}
                </p>
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center gap-2.5 mb-6">
                <div className="p-2 bg-primary/10 rounded-xl">
                    <PieChartIcon className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-base font-bold text-foreground">{t('dashboard.spending_by_category')}</h3>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* Donut Chart */}
                <div className="flex-shrink-0 relative">
                    <ResponsiveContainer width={180} height={180}>
                        <PieChart>
                            <Pie
                                data={data as any}
                                cx="50%"
                                cy="50%"
                                innerRadius={54}
                                outerRadius={82}
                                paddingAngle={3}
                                dataKey="total"
                                onMouseEnter={(_: unknown, index: number) => setActiveIndex(index)}
                                onMouseLeave={() => setActiveIndex(null)}
                            >
                                {data.map((_: unknown, index: number) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={COLORS[index % COLORS.length]}
                                        opacity={activeIndex === null || activeIndex === index ? 1 : 0.4}
                                        stroke="transparent"
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value: number | undefined) => [`${(value || 0).toFixed(2)} ${homeCurrency}`, '']}
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '10px',
                                    fontSize: '12px',
                                    color: 'hsl(var(--foreground))',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                }}
                                itemStyle={{ color: 'hsl(var(--foreground))' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    {/* Center label */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <p className="text-2xl font-black text-foreground">${total.toFixed(0)}</p>
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{t('dashboard.per_month')}</p>
                    </div>
                </div>

                {/* Category List */}
                <div className="flex-1 space-y-3 w-full">
                    {data.map((category, index) => {
                        const percentage = (category.total / total) * 100;
                        const color = COLORS[index % COLORS.length];
                        return (
                            <div
                                key={category.category}
                                className="group cursor-default"
                                onMouseEnter={() => setActiveIndex(index)}
                                onMouseLeave={() => setActiveIndex(null)}
                            >
                                <div className="flex items-center justify-between mb-1.5">
                                    <div className="flex items-center gap-2">
                                        <div
                                            className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-transform group-hover:scale-125"
                                            style={{ backgroundColor: color }}
                                        />
                                        <span className="text-sm font-medium text-foreground">
                                            {category.category}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground">{percentage.toFixed(0)}%</span>
                                        <span className="text-sm font-bold text-foreground">
                                            {category.total.toFixed(0)} {homeCurrency}
                                        </span>
                                    </div>
                                </div>
                                <div className="w-full bg-secondary/30 rounded-full h-1.5 overflow-hidden">
                                    <div
                                        className="h-1.5 rounded-full transition-all duration-500"
                                        style={{
                                            width: `${percentage}%`,
                                            backgroundColor: color,
                                            opacity: activeIndex === null || activeIndex === index ? 1 : 0.3,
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
