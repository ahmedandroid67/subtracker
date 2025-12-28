import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface SpendingTrendsProps {
    homeCurrency: string;
}

// Mock data for now - this would come from the backend in a real implementation
const generateMockData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => ({
        month,
        spending: Math.floor(Math.random() * 50) + index * 5, // Trending upward
    }));
};

const SpendingTrends: React.FC<SpendingTrendsProps> = ({ homeCurrency }) => {
    const data = generateMockData();

    return (
        <div className="card h-full">
            <h3 className="text-xl font-bold text-foreground mb-2">Spending Trends</h3>
            <p className="text-sm text-muted-foreground mb-6">Monthly spending over the past year</p>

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
                        tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip
                        formatter={(value: number) => [`$${value.toFixed(2)} ${homeCurrency}`, 'Spending']}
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
                <div
                    className="rounded-lg p-4"
                    style={{ backgroundColor: 'hsl(219deg 37.04% 10.59%)' }}
                >
                    <p className="text-xs text-muted-foreground mb-1">Monthly Average</p>
                    <p className="text-xl font-bold text-foreground">
                        ${(data.reduce((acc, item) => acc + item.spending, 0) / data.length).toFixed(2)}
                    </p>
                </div>
                <div
                    className="rounded-lg p-4"
                    style={{ backgroundColor: 'hsl(219deg 37.04% 10.59%)' }}
                >
                    <p className="text-xs text-muted-foreground mb-1">End of Year Total</p>
                    <p className="text-xl font-bold text-foreground">
                        ${data[data.length - 1].spending.toFixed(2)}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SpendingTrends;
