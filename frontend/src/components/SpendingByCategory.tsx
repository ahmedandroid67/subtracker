import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { analyticsAPI } from '../services/api';
import type { CategoryBreakdown } from '../types';
import { Loader } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SpendingByCategoryProps {
    homeCurrency: string;
}

const COLORS = ['#f97316', '#3b82f6', '#64748b', '#8b5cf6', '#10b981', '#ef4444', '#f59e0b', '#06b6d4'];

const SpendingByCategory: React.FC<SpendingByCategoryProps> = ({ homeCurrency }) => {
    const { t } = useTranslation();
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
            <div className="card h-full flex items-center justify-center min-h-[400px]">
                <Loader className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="card h-full flex flex-col items-center justify-center py-12">
                <h3 className="text-xl font-bold text-foreground mb-4">{t('dashboard.spending_by_category')}</h3>
                <p className="text-muted-foreground text-center">
                    {t('dashboard.no_data')} {t('dashboard.add_subs_to_see_data')}
                </p>
            </div>
        );
    }

    return (
        <div className="card h-full">
            <h3 className="text-xl font-bold text-foreground mb-6">{t('dashboard.spending_by_category')}</h3>

            <div className="flex flex-col lg:flex-row items-center gap-8">
                {/* Donut Chart */}
                <div className="flex-shrink-0">
                    <ResponsiveContainer width={200} height={200}>
                        <PieChart>
                            <Pie
                                data={data as any}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={90}
                                paddingAngle={2}
                                dataKey="total"
                            >
                                {data.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value: number | undefined) => `${(value || 0).toFixed(2)} ${homeCurrency}`}
                                contentStyle={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    border: 'none',
                                    borderRadius: '8px',
                                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="text-center mt-2">
                        <p className="text-3xl font-bold text-foreground">
                            ${total.toFixed(0)}
                        </p>
                        <p className="text-sm text-muted-foreground">{t('dashboard.per_month')}</p>
                    </div>
                </div>

                {/* Category List with Progress Bars */}
                <div className="flex-1 space-y-4 w-full">
                    {data.map((category, index) => {
                        const percentage = (category.total / total) * 100;
                        return (
                            <div key={category.category}>
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                        />
                                        <span className="text-sm font-medium text-foreground">
                                            {category.category}
                                        </span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                                        ${category.total.toFixed(2)}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div
                                        className="h-2 rounded-full transition-all duration-500"
                                        style={{
                                            width: `${percentage}%`,
                                            backgroundColor: COLORS[index % COLORS.length],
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
