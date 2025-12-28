import React, { useState } from 'react';
import { subscriptionsAPI } from '../services/api';
import { X, Save, Loader } from 'lucide-react';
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
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 px-6 py-4 flex justify-between items-center rounded-t-2xl">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Subscription</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                        disabled={loading}
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Service Name */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Service Name *</label>
                            <input
                                type="text"
                                name="service_name"
                                value={formData.service_name}
                                onChange={handleChange}
                                required
                                className="input-field"
                                placeholder="Netflix, Spotify, etc."
                                disabled={loading}
                            />
                        </div>

                        {/* Logo */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Logo (Emoji)</label>
                            <input
                                type="text"
                                name="logo"
                                value={formData.logo}
                                onChange={handleChange}
                                className="input-field text-2xl"
                                maxLength={2}
                                disabled={loading}
                            />
                        </div>

                        {/* Color */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
                            <input
                                type="color"
                                name="color"
                                value={formData.color}
                                onChange={handleChange}
                                className="input-field h-12"
                                disabled={loading}
                            />
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="input-field"
                                disabled={loading}
                            >
                                {CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Cost */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cost *</label>
                            <input
                                type="number"
                                name="cost"
                                value={formData.cost}
                                onChange={handleChange}
                                required
                                step="0.01"
                                min="0"
                                className="input-field"
                                placeholder="15.99"
                                disabled={loading}
                            />
                        </div>

                        {/* Currency */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Currency</label>
                            <select
                                name="currency"
                                value={formData.currency}
                                onChange={handleChange}
                                className="input-field"
                                disabled={loading}
                            >
                                {CURRENCIES.map((curr) => (
                                    <option key={curr} value={curr}>
                                        {curr}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Billing Cycle */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Billing Cycle</label>
                            <select
                                name="billing_cycle"
                                value={formData.billing_cycle}
                                onChange={handleChange}
                                className="input-field"
                                disabled={loading}
                            >
                                {BILLING_CYCLES.map((cycle) => (
                                    <option key={cycle} value={cycle}>
                                        {cycle}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Next Billing Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Next Billing Date *</label>
                            <input
                                type="date"
                                name="next_billing_date"
                                value={formData.next_billing_date}
                                onChange={handleChange}
                                required
                                className="input-field"
                                disabled={loading}
                            />
                        </div>

                        {/* Reminder Days */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Reminder (days before)</label>
                            <input
                                type="number"
                                name="reminder_days"
                                value={formData.reminder_days}
                                onChange={handleChange}
                                min="0"
                                max="30"
                                className="input-field"
                                disabled={loading}
                            />
                        </div>

                        {/* Is Trial */}
                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                name="is_trial"
                                checked={formData.is_trial}
                                onChange={handleChange}
                                className="w-4 h-4 text-primary border-gray-300 dark:border-gray-600 rounded focus:ring-primary"
                                disabled={loading}
                            />
                            <label className="ml-2 text-sm font-medium text-gray-700">This is a free trial</label>
                        </div>

                        {/* Notes */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Notes (Optional)</label>
                            <textarea
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                rows={3}
                                className="input-field resize-none"
                                placeholder="Any additional notes..."
                                disabled={loading}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="mt-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end space-x-3 mt-6 pt-6 border-t dark:border-gray-700">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary flex items-center"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader className="w-5 h-5 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5 mr-2" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditSubscriptionModal;
