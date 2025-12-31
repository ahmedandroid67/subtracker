import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import SMSSettings from '../components/SMSSettings';
import PushSettings from '../components/PushSettings';
import PaymentMethodsManager from '../components/PaymentMethodsManager';
import CategoryManager from '../components/CategoryManager';
import ExportReports from '../components/ExportReports';
import FamilySettings from '../components/FamilySettings';
import { User, Bell, Globe, CreditCard, Save, CheckCircle, AlertCircle, Users } from 'lucide-react';
import axios from 'axios';
import { authAPI } from '../services/api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Settings: React.FC = () => {
    const { t } = useTranslation();
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');

    // Profile state
    const [name, setName] = useState(user?.name || '');
    const [homeCurrency, setHomeCurrency] = useState(user?.home_currency || 'USD');
    const [defaultView, setDefaultView] = useState(user?.default_view || 'Grid');
    const [dateFormat, setDateFormat] = useState(user?.date_format || 'DD/MM/YYYY');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Password change state
    const [passwords, setPasswords] = useState({
        current: '',
        new: '',
        confirm: ''
    });
    const [passwordError, setPasswordError] = useState('');
    const [changingPassword, setChangingPassword] = useState(false);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        try {
            const response = await authAPI.updateProfile({
                name,
                home_currency: homeCurrency,
            });
            updateUser(response.user);
            setMessage({ type: 'success', text: t('settings.profile.update_success') });
        } catch (error: any) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || t('settings.profile.update_error')
            });
        } finally {
            setSaving(false);
        }
    };

    const handleUpdatePreferences = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        try {
            const response = await authAPI.updateProfile({
                default_view: defaultView,
                date_format: dateFormat
            });
            updateUser(response.user);
            setMessage({ type: 'success', text: t('settings.profile.update_success') });
        } catch (error: any) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || t('settings.profile.update_error')
            });
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');

        if (passwords.new !== passwords.confirm) {
            setPasswordError(t('auth.passwords_dont_match'));
            return;
        }

        if (passwords.new.length < 6) {
            setPasswordError(t('auth.password_too_short'));
            return;
        }

        setChangingPassword(true);
        try {
            await authAPI.changePassword({
                current_password: passwords.current,
                new_password: passwords.new
            });
            setPasswords({ current: '', new: '', confirm: '' });
            setMessage({ type: 'success', text: t('settings.preferences.change_password_success') || 'Password changed successfully!' });
        } catch (error: any) {
            setPasswordError(error.response?.data?.error || 'Failed to change password');
        } finally {
            setChangingPassword(false);
        }
    };

    const handleUpdateSMSSettings = async (settings: any) => {
        try {
            const token = localStorage.getItem('token');

            if (settings.phone_number && settings.code) {
                // Verify phone
                await axios.post(
                    `${API_URL}/sms/verify-code`,
                    {
                        phone_number: settings.phone_number,
                        code: settings.code
                    },
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );
            } else {
                // Update SMS settings
                await axios.put(
                    `${API_URL}/sms/settings`,
                    settings,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );
            }
        } catch (error) {
            console.error(' to update SMS settings:', error);
            throw error;
        }
    };

    const tabs = [
        { id: 'profile', label: t('settings.tabs.profile'), icon: User },
        { id: 'notifications', label: t('settings.tabs.notifications'), icon: Bell },
        { id: 'billing', label: t('settings.tabs.billing'), icon: CreditCard },
        { id: 'family', label: t('settings.tabs.family'), icon: Users },
        { id: 'preferences', label: t('settings.tabs.preferences'), icon: Globe },
    ];

    return (
        <div className="min-h-screen">
            <Header onAddClick={() => navigate('/dashboard')} />

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-foreground mb-2">{t('settings.title')}</h1>
                    <p className="text-muted-foreground">{t('settings.subtitle')}</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 border-b border-border mb-8 overflow-x-auto no-scrollbar whitespace-nowrap">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 ${activeTab === tab.id
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Tab Content */}
                <div className="space-y-6">
                    {activeTab === 'profile' && (
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="card p-6">
                                <h3 className="text-lg font-bold text-foreground mb-4">{t('settings.profile.title')}</h3>

                                {message && (
                                    <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${message.type === 'success'
                                        ? 'bg-green-500/10 border border-green-500/20 text-green-500'
                                        : 'bg-red-500/10 border border-red-500/20 text-red-500'
                                        }`}>
                                        {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                        <p className="text-sm font-medium">{message.text}</p>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            {t('settings.profile.email')}
                                        </label>
                                        <input
                                            type="email"
                                            value={user?.email || ''}
                                            disabled
                                            className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white opacity-50 cursor-not-allowed"
                                        />
                                        <p className="mt-1 text-xs text-muted-foreground">{t('settings.profile.email_desc')}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            {t('settings.profile.name')}
                                        </label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder={t('settings.profile.name_placeholder')}
                                            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            {t('settings.profile.home_currency')}
                                            {user?.effective_tier === 'BASIC' && (
                                                <span className="ml-2 text-xs text-amber-500">⚡ PRO Feature</span>
                                            )}
                                        </label>
                                        <select
                                            value={homeCurrency}
                                            onChange={(e) => setHomeCurrency(e.target.value)}
                                            disabled={user?.effective_tier === 'BASIC'}
                                            className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary ${user?.effective_tier === 'BASIC' ? 'opacity-50 cursor-not-allowed' : ''
                                                }`}
                                        >
                                            <option value="USD">USD - US Dollar</option>
                                            <option value="EUR">EUR - Euro</option>
                                            <option value="GBP">GBP - British Pound</option>
                                            <option value="MAD">MAD - Moroccan Dirham</option>
                                            <option value="CAD">CAD - Canadian Dollar</option>
                                            <option value="AUD">AUD - Australian Dollar</option>
                                        </select>
                                        {user?.effective_tier === 'BASIC' && (
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Multi-currency support requires PRO plan. <Link to="/upgrade" className="text-primary hover:underline font-bold">Upgrade now</Link>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? t('settings.saving') : t('settings.save_changes')}
                                </button>
                            </div>
                        </form>
                    )}

                    {activeTab === 'notifications' && (
                        <>
                            {/* Email Notifications */}
                            <div className="card p-6">
                                <div className="flex items-center space-x-3 mb-6">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Bell className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-foreground">{t('settings.notifications.email_title')}</h3>
                                        <p className="text-sm text-muted-foreground">{t('settings.notifications.email_desc')}</p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                        <span className="text-foreground">{t('settings.notifications.renewal_reminders')}</span>
                                        <input type="checkbox" defaultChecked className="w-5 h-5 text-primary" />
                                    </label>
                                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                        <span className="text-foreground">{t('settings.notifications.trial_alerts')}</span>
                                        <input type="checkbox" defaultChecked className="w-5 h-5 text-primary" />
                                    </label>
                                </div>
                            </div>

                            {/* SMS Notifications */}
                            <SMSSettings
                                phoneNumber={user?.phone_number || null}
                                phoneVerified={user?.phone_verified || false}
                                smsEnabled={user?.sms_enabled || false}
                                smsReminderDays={user?.sms_reminder_days || 1}
                                onUpdate={handleUpdateSMSSettings}
                            />

                            {/* Browser Push Notifications */}
                            <PushSettings />
                        </>
                    )}

                    {activeTab === 'billing' && (
                        <>
                            <PaymentMethodsManager />
                            <ExportReports />
                        </>
                    )}

                    {activeTab === 'family' && (
                        <FamilySettings />
                    )}

                    {activeTab === 'preferences' && (
                        <form onSubmit={handleUpdatePreferences} className="space-y-6">
                            {message && (
                                <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success'
                                    ? 'bg-green-500/10 border border-green-500/20 text-green-500'
                                    : 'bg-red-500/10 border border-red-500/20 text-red-500'
                                    }`}>
                                    {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                    <p className="text-sm font-medium">{message.text}</p>
                                </div>
                            )}

                            <div className="card p-6">
                                <h3 className="text-lg font-bold text-foreground mb-4">{t('settings.preferences.title')}</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            {t('settings.preferences.default_view')}
                                        </label>
                                        <select
                                            value={defaultView}
                                            onChange={(e) => setDefaultView(e.target.value as 'Grid' | 'List')}
                                            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                        >
                                            <option value="Grid">{t('settings.preferences.grid_view')}</option>
                                            <option value="List">{t('settings.preferences.list_view')}</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            {t('settings.preferences.date_format')}
                                        </label>
                                        <select
                                            value={dateFormat}
                                            onChange={(e) => setDateFormat(e.target.value)}
                                            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                        >
                                            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                                            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                                            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Change Password Section */}
                            <div className="card p-6">
                                <h3 className="text-lg font-bold text-foreground mb-4">{t('settings.preferences.change_password')}</h3>
                                <form onSubmit={handlePasswordChange} className="space-y-4">
                                    {passwordError && (
                                        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">
                                            {passwordError}
                                        </div>
                                    )}
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            {t('settings.preferences.current_password')}
                                        </label>
                                        <input
                                            type="password"
                                            value={passwords.current}
                                            onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                                            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-foreground mb-2">
                                                {t('settings.preferences.new_password')}
                                            </label>
                                            <input
                                                type="password"
                                                value={passwords.new}
                                                onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                                                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-foreground mb-2">
                                                {t('settings.preferences.confirm_password')}
                                            </label>
                                            <input
                                                type="password"
                                                value={passwords.confirm}
                                                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                                                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end pt-2">
                                        <button
                                            type="submit"
                                            disabled={changingPassword}
                                            className="bg-secondary/10 hover:bg-secondary/20 text-foreground px-6 py-2 rounded-xl font-bold transition-all disabled:opacity-50"
                                        >
                                            {changingPassword ? t('settings.saving') : t('settings.preferences.change_password')}
                                        </button>
                                    </div>
                                </form>
                            </div>


                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? t('settings.saving') : t('settings.save_changes')}
                                </button>
                            </div>

                            <div className="card p-6">
                                <CategoryManager />
                            </div>
                        </form>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Settings;
