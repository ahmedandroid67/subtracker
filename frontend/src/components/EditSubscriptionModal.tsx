import React, { useState } from 'react';
import { subscriptionsAPI } from '../services/api';
import { X, Save, Loader, CreditCard, DollarSign, Calendar, Tag, Info } from 'lucide-react';
import type { Subscription } from '../types';

interface EditSubscriptionModalProps {
    subscription: Subscription;
    onClose: () => void;
    onSuccess: () => void;
}

const CATEGORIES = [
    'Entertainment',
    'Development',
    'Design',
    'Business',
    'Productivity',
    'Cloud Storage',
    'Security',
    'Other',
];

const BILLING_CYCLES = ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly', 'One-time'];

const CURRENCIES = ['USD', 'EUR', 'GBP', 'MAD', 'CAD', 'AUD'];

const EditSubscriptionModal: React.FC<EditSubscriptionModalProps> = ({ subscription, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        service_name: subscription.service_name,
        logo: subscription.logo,
        color: subscription.color,
        category: subscription.category || 'Other',
        cost: subscription.cost.toString(),
        currency: subscription.currency,
        billing_cycle: subscription.billing_cycle,
        next_billing_date: subscription.next_billing_date,
        is_trial: subscription.is_trial,
        reminder_days: subscription.reminder_days,
        notes: subscription.notes || '',
        payment_method_id: (subscription as any).payment_method_id || '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

    React.useEffect(() => {
        const fetchPaymentMethods = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payment-methods`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setPaymentMethods(data);
                }
            } catch (err) {
                console.error('Failed to fetch payment methods', err);
            }
        };
        fetchPaymentMethods();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await subscriptionsAPI.update(subscription.id, {
                ...formData,
                cost: parseFloat(formData.cost),
            });
            onSuccess();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to update subscription');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-300">
            <div className="bg-card rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-border/50 dark:border-pink-500/30 animate-in fade-in zoom-in duration-300">
                {/* Header */}
                <div className="px-8 py-6 flex justify-between items-center border-b border-border/50 dark:border-pink-500/20 bg-secondary/5">
                    <div>
                        <h2 className="text-2xl font-bold text-foreground">Edit Subscription</h2>
                        <p className="text-sm text-muted-foreground mt-1">Modify your "{subscription.service_name}" details</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-secondary/20 text-muted-foreground hover:text-foreground transition-all duration-200"
                        disabled={loading}
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Form Content */}
                <div className="overflow-y-auto custom-scrollbar flex-1 p-8">
                    <form id="edit-subscription-form" onSubmit={handleSubmit} className="space-y-8">
                        {/* Section: Basic Information */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-primary/10 rounded-lg">
                                    <Tag className="w-4 h-4 text-primary" />
                                </div>
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-primary/80">Basic Information</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Service Name */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Service Name *</label>
                                    <input
                                        type="text"
                                        name="service_name"
                                        value={formData.service_name}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                        disabled={loading}
                                    />
                                </div>

                                {/* Logo */}
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Logo (Emoji)</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="logo"
                                            value={formData.logo}
                                            onChange={handleChange}
                                            className="w-full px-5 py-3.5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-2xl text-center"
                                            maxLength={2}
                                            disabled={loading}
                                        />
                                        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-muted-foreground/30">
                                            <span className="text-xs">Emoji</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Color */}
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Accent Color</label>
                                    <div className="flex gap-3">
                                        <input
                                            type="color"
                                            name="color"
                                            value={formData.color}
                                            onChange={handleChange}
                                            className="w-16 h-14 p-1.5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl cursor-pointer"
                                            disabled={loading}
                                        />
                                        <input
                                            type="text"
                                            value={formData.color}
                                            readOnly
                                            className="flex-1 px-5 py-3.5 bg-secondary/10 dark:bg-black/10 border border-border/20 dark:border-pink-500/10 rounded-2xl text-muted-foreground text-sm font-mono text-center"
                                        />
                                    </div>
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Category</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200 appearance-none"
                                        disabled={loading}
                                    >
                                        {CATEGORIES.map((cat) => (
                                            <option key={cat} value={cat} className="bg-card dark:bg-[#1a0f2e]">
                                                {cat}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Payment Method */}
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Payment Method</label>
                                    <div className="relative">
                                        <select
                                            name="payment_method_id"
                                            value={formData.payment_method_id}
                                            onChange={handleChange}
                                            className="w-full px-5 py-3.5 bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200 appearance-none pl-12"
                                            disabled={loading}
                                        >
                                            <option value="" className="bg-card dark:bg-[#1a0f2e]">No Card Linked</option>
                                            {paymentMethods.map((pm: any) => (
                                                <option key={pm.id} value={pm.id} className="bg-card dark:bg-[#1a0f2e]">
                                                    {pm.name} (•••• {pm.last4})
                                                </option>
                                            ))}
                                        </select>
                                        <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section: Billing Details */}
                        <div className="space-y-6 pt-4 border-t border-border/20 dark:border-pink-500/10">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-accent-blue/10 rounded-lg">
                                    <DollarSign className="w-4 h-4 text-accent-blue" />
                                </div>
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-accent-blue/80">Billing Details</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Cost */}
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Cost *</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            name="cost"
                                            value={formData.cost}
                                            onChange={handleChange}
                                            required
                                            step="0.01"
                                            min="0"
                                            className="w-full px-5 py-3.5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200"
                                            disabled={loading}
                                        />
                                        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none font-bold text-muted-foreground/30">
                                            {formData.currency}
                                        </div>
                                    </div>
                                </div>

                                {/* Currency */}
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Currency</label>
                                    <select
                                        name="currency"
                                        value={formData.currency}
                                        onChange={handleChange}
                                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200 appearance-none"
                                        disabled={loading}
                                    >
                                        {CURRENCIES.map((curr) => (
                                            <option key={curr} value={curr} className="bg-card dark:bg-[#1a0f2e]">
                                                {curr}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Billing Cycle */}
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Billing Cycle</label>
                                    <select
                                        name="billing_cycle"
                                        value={formData.billing_cycle}
                                        onChange={handleChange}
                                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200 appearance-none"
                                        disabled={loading}
                                    >
                                        {BILLING_CYCLES.map((cycle) => (
                                            <option key={cycle} value={cycle} className="bg-card dark:bg-[#1a0f2e]">
                                                {cycle}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Next Billing Date */}
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Next Billing Date *</label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            name="next_billing_date"
                                            value={formData.next_billing_date}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-5 py-3.5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200 [color-scheme:dark] pl-12"
                                            disabled={loading}
                                        />
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50 pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section: Notifications & Notes */}
                        <div className="space-y-6 pt-4 border-t border-border/20 dark:border-pink-500/10">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-accent-orange/10 rounded-lg">
                                    <Info className="w-4 h-4 text-accent-orange" />
                                </div>
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-accent-orange/80">Preferences & Notes</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Reminder Days */}
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Reminder (days before)</label>
                                    <input
                                        type="number"
                                        name="reminder_days"
                                        value={formData.reminder_days}
                                        onChange={handleChange}
                                        min="0"
                                        max="30"
                                        className="w-full px-5 py-3.5 bg-secondary/30 dark:bg-black/20 border border-border/50 dark:border-pink-500/20 rounded-2xl text-foreground focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200"
                                        disabled={loading}
                                    />
                                </div>

                                {/* Is Trial */}
                                <div className="flex items-end pb-3">
                                    <label className="flex items-center gap-4 cursor-pointer group">
                                        <div className="relative">
                                            <input
                                                type="checkbox"
                                                name="is_trial"
                                                checked={formData.is_trial}
                                                onChange={handleChange}
                                                className="sr-only"
                                                disabled={loading}
                                            />
                                            <div className={`w-12 h-6 rounded-full transition-all duration-300 ${formData.is_trial ? 'bg-primary' : 'bg-muted/30'}`}></div>
                                            <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${formData.is_trial ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                        </div>
                                        <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">This is a free trial</span>
                                    </label>
                                </div>

                                {/* Notes */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-muted-foreground mb-2 ml-1">Notes (Optional)</label>
                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        rows={3}
                                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-pink-500/20 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all duration-200 resize-none placeholder:text-slate-400 dark:placeholder:text-slate-600"
                                        placeholder="Add account details, cancellation steps, etc..."
                                        disabled={loading}
                                    />
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Footer Actions */}
                <div className="px-8 py-6 border-t border-border/50 dark:border-pink-500/20 bg-secondary/10 dark:bg-black/20 backdrop-blur-md">
                    {error && (
                        <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 animate-in slide-in-from-top-2 duration-300">
                            <Info className="w-4 h-4" />
                            {error}
                        </div>
                    )}
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 rounded-2xl font-medium text-muted-foreground hover:bg-secondary/30 hover:text-foreground transition-all duration-200"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            form="edit-subscription-form"
                            type="submit"
                            className="px-8 py-2.5 bg-primary text-primary-foreground rounded-2xl font-bold shadow-lg shadow-primary/20 hover:brightness-110 active:scale-95 transition-all duration-200 flex items-center gap-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader className="w-5 h-5 animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditSubscriptionModal;

