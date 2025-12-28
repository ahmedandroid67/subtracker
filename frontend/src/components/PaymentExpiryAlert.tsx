import React, { useState, useEffect } from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const PaymentExpiryAlert: React.FC = () => {
    const [expiringCards, setExpiringCards] = useState<any[]>([]);

    useEffect(() => {
        const fetchExpiring = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`${API_URL}/payment-methods/expiring`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setExpiringCards(res.data);
            } catch (err) {
                console.error('Failed to fetch expiring cards', err);
            }
        };
        fetchExpiring();
    }, []);

    if (expiringCards.length === 0) return null;

    return (
        <div className="mb-8 space-y-3">
            {expiringCards.map(card => (
                <div key={card.id} className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-100 dark:bg-amber-800/50 rounded-full">
                            <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div>
                            <h4 className="font-bold text-amber-900 dark:text-amber-300">
                                Card Exiring Soon: {card.name} (•••• {card.last4})
                            </h4>
                            <p className="text-sm text-amber-700 dark:text-amber-400">
                                This card expires in {card.expiry_month}/{card.expiry_year}. Update your subscriptions to avoid payment failures.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => window.location.href = '/settings'}
                        className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors font-medium shadow-sm"
                    >
                        Update Subscriptions
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            ))}
        </div>
    );
};

export default PaymentExpiryAlert;
