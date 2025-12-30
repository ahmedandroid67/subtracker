import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface PaymentMethod {
    id: string;
    name: string;
    last4: string;
    brand: string;
    expiry_month: number;
    expiry_year: number;
    is_expiring_soon: boolean;
}

interface Subscription {
    id: string;
    service_name: string;
    payment_method_id: string | null;
}

const PaymentMethodsManager: React.FC = () => {
    const { t } = useTranslation();
    const [methods, setMethods] = useState<PaymentMethod[]>([]);
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showAdd, setShowAdd] = useState(false);
    const [newCard, setNewCard] = useState({
        name: '',
        last4: '',
        brand: 'Visa',
        expiry_month: 1,
        expiry_year: new Date().getFullYear()
    });

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const [methodsRes, subsRes] = await Promise.all([
                axios.get(`${API_URL}/payment-methods`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${API_URL}/subscriptions`, { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setMethods(methodsRes.data);
            setSubscriptions(subsRes.data);
        } catch (err) {
            console.error('Failed to fetch data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddCard = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/payment-methods`, newCard, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowAdd(false);
            setNewCard({
                name: '',
                last4: '',
                brand: 'Visa',
                expiry_month: 1,
                expiry_year: new Date().getFullYear()
            });
            fetchData();
        } catch (err: any) {
            console.error('Failed to add card', err);
            setError(err.response?.data?.error || 'Failed to add card. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCard = async (id: string) => {
        if (!confirm(t('billing.delete_confirm'))) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_URL}/payment-methods/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) {
            console.error('Failed to delete card', err);
        }
    };

    const handleBulkLink = async (cardId: string, subscriptionIds: string[]) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${API_URL}/payment-methods/${cardId}/bulk-update`, {
                subscription_ids: subscriptionIds
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) {
            console.error('Failed to update subscriptions', err);
        }
    };

    return (
        <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <CreditCard className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-foreground">{t('billing.title')}</h3>
                        <p className="text-sm text-muted-foreground">{t('billing.description')}</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowAdd(!showAdd)}
                    className="btn-secondary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    {t('billing.add_card')}
                </button>
            </div>

            {showAdd && (
                <form onSubmit={handleAddCard} className="mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1 ml-1">{t('billing.nickname')}</label>
                            <input
                                required
                                type="text"
                                placeholder={t('billing.nickname_placeholder')}
                                className="input-field"
                                value={newCard.name}
                                onChange={e => setNewCard({ ...newCard, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1 ml-1">{t('billing.last4')}</label>
                            <input
                                required
                                type="text"
                                maxLength={4}
                                placeholder="4242"
                                className="input-field"
                                value={newCard.last4}
                                onChange={e => setNewCard({ ...newCard, last4: e.target.value.replace(/\D/g, '') })}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1 ml-1">{t('billing.brand')}</label>
                            <select
                                className="input-field"
                                value={newCard.brand}
                                onChange={e => setNewCard({ ...newCard, brand: e.target.value })}
                            >
                                <option className="dark:bg-gray-800">Visa</option>
                                <option className="dark:bg-gray-800">Mastercard</option>
                                <option className="dark:bg-gray-800">Amex</option>
                                <option className="dark:bg-gray-800">Discover</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1 ml-1">{t('billing.expiry_month')}</label>
                            <select
                                className="input-field"
                                value={newCard.expiry_month}
                                onChange={e => setNewCard({ ...newCard, expiry_month: parseInt(e.target.value) })}
                            >
                                {Array.from({ length: 12 }, (_, i) => (
                                    <option key={i + 1} value={i + 1} className="dark:bg-gray-800">{i + 1}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1 ml-1">{t('billing.expiry_year')}</label>
                            <input
                                type="number"
                                className="input-field"
                                value={newCard.expiry_year}
                                onChange={e => setNewCard({ ...newCard, expiry_year: parseInt(e.target.value) })}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-xl flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            {error}
                        </div>
                    )}
                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={() => setShowAdd(false)}
                            className="px-6 py-2.5 rounded-xl font-medium text-muted-foreground hover:bg-secondary/20 transition-all"
                            disabled={loading}
                        >
                            {t('common.cancel')}
                        </button>
                        <button
                            type="submit"
                            className="btn-primary flex items-center gap-2 px-8 py-2.5 shadow-lg shadow-primary/20"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    {t('settings.saving')}
                                </>
                            ) : (
                                t('billing.save_card')
                            )}
                        </button>
                    </div>
                </form>
            )}

            <div className="space-y-6">
                {methods.map((card: PaymentMethod) => {
                    const linkedSubs = subscriptions.filter((s: Subscription) => s.payment_method_id === card.id);
                    const unlinkedSubs = subscriptions.filter((s: Subscription) => s.payment_method_id !== card.id);

                    return (
                        <div key={card.id} className="p-4 bg-gray-50 dark:bg-gray-800/30 rounded-lg border dark:border-gray-700/50">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-8 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center font-bold text-xs uppercase text-foreground">
                                        {card.brand}
                                    </div>
                                    <div>
                                        <p className="font-bold text-foreground">{card.name}</p>
                                        <p className="text-sm text-muted-foreground">•••• {card.last4} | Exp: {card.expiry_month}/{card.expiry_year}</p>
                                    </div>
                                    {card.is_expiring_soon && (
                                        <div className="flex items-center gap-1 text-amber-500 bg-amber-500/10 px-2 py-1 rounded text-xs font-medium">
                                            <AlertTriangle className="w-3 h-3" />
                                            {t('billing.expiring_soon')}
                                        </div>
                                    )}
                                </div>
                                <button onClick={() => handleDeleteCard(card.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Linked Subscriptions */}
                            <div className="pl-16 space-y-2">
                                <div className="text-sm font-medium text-muted-foreground mb-2">{t('billing.linked_subscriptions')} ({linkedSubs.length}):</div>
                                {linkedSubs.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {linkedSubs.map((sub: Subscription) => (
                                            <span key={sub.id} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium border border-primary/20">
                                                {sub.service_name}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-xs text-muted-foreground/60 italic">{t('billing.no_linked')}</div>
                                )}

                                {unlinkedSubs.length > 0 && (
                                    <div className="mt-4 pt-4 border-t dark:border-gray-700/50">
                                        <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-tight">{t('billing.bulk_link')}</label>
                                        <select
                                            className="w-full md:w-auto text-xs px-2 py-1.5 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded focus:ring-1 focus:ring-primary outline-none"
                                            onChange={(e) => {
                                                if (e.target.value) {
                                                    handleBulkLink(card.id, [e.target.value]);
                                                    e.target.value = '';
                                                }
                                            }}
                                        >
                                            <option value="">{t('billing.select_to_link')}</option>
                                            {unlinkedSubs.map((sub: Subscription) => (
                                                <option key={sub.id} value={sub.id}>{sub.service_name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}

                {methods.length === 0 && !loading && (
                    <div className="text-center py-6 text-muted-foreground">
                        {t('billing.no_methods')}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentMethodsManager;
