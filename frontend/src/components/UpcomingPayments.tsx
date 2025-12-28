import React from 'react';
import type { Subscription } from '../types';
import { Calendar, Clock } from 'lucide-react';

interface UpcomingPaymentsProps {
    subscriptions: Subscription[];
    homeCurrency: string;
}

const UpcomingPayments: React.FC<UpcomingPaymentsProps> = ({ subscriptions, homeCurrency }) => {
    const getDaysUntil = (date: string): number => {
        const today = new Date();
        const nextBilling = new Date(date);
        const diffTime = nextBilling.getTime() - today.getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const getDaysText = (days: number): string => {
        if (days === 0) return 'Today';
        if (days === 1) return 'Tomorrow';
        return `In ${days} days`;
    };

    const getUrgencyColor = (days: number): string => {
        if (days <= 1) return 'bg-red-100 border-red-300 text-red-800';
        if (days <= 3) return 'bg-orange-100 border-orange-300 text-orange-800';
        if (days <= 7) return 'bg-yellow-100 border-yellow-300 text-yellow-800';
        return 'bg-green-100 border-green-300 text-green-800';
    };

    const formatDate = (date: string): string => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <div className="mb-8">
            <div className="flex items-center mb-4">
                <Calendar className="w-6 h-6 text-primary mr-2" />
                <h2 className="text-2xl font-bold text-gray-900">Upcoming Payments</h2>
                <span className="ml-3 bg-primary-100 text-primary-800 text-sm font-semibold px-3 py-1 rounded-full">
                    Next 30 days
                </span>
            </div>

            <div className="space-y-3">
                {subscriptions.map((sub) => {
                    const daysUntil = getDaysUntil(sub.next_billing_date);
                    return (
                        <div
                            key={sub.id}
                            className={`rounded-xl border-2 p-4 transition-all duration-200 hover:shadow-lg ${getUrgencyColor(
                                daysUntil
                            )}`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    {/* Logo */}
                                    <div
                                        className="w-14 h-14 rounded-lg flex items-center justify-center text-2xl shadow-md"
                                        style={{ backgroundColor: sub.color }}
                                    >
                                        {sub.logo}
                                    </div>

                                    {/* Details */}
                                    <div>
                                        <div className="flex items-center space-x-2">
                                            <h3 className="font-bold text-lg">{sub.service_name}</h3>
                                            {sub.is_trial && (
                                                <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded">
                                                    TRIAL
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center space-x-4 mt-1 text-sm">
                                            <span className="font-semibold">
                                                {sub.cost} {sub.currency}
                                            </span>
                                            <span className="text-gray-600">•</span>
                                            <span>{formatDate(sub.next_billing_date)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Days Until */}
                                <div className="text-right">
                                    <div className="flex items-center space-x-2 mb-1">
                                        <Clock className="w-4 h-4" />
                                        <span className="font-bold text-lg">{getDaysText(daysUntil)}</span>
                                    </div>
                                    <span className="text-sm opacity-75">{sub.billing_cycle}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default UpcomingPayments;
