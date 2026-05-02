import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import SMSSettings from '../components/SMSSettings';
import PushSettings from '../components/PushSettings';
import PaymentMethodsManager from '../components/PaymentMethodsManager';

import ExportReports from '../components/ExportReports';
import FamilySettings from '../components/FamilySettings';
import { User, Bell, Globe, CreditCard, Save, CheckCircle, AlertCircle, Users } from 'lucide-react';
import axios from 'axios';
import { authAPI } from '../services/api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const CURRENCIES = [
    { code: 'USD', label: 'USD - US Dollar' },
    { code: 'EUR', label: 'EUR - Euro' },
    { code: 'GBP', label: 'GBP - British Pound' },
    { code: 'MAD', label: 'MAD - Moroccan Dirham' },
    { code: 'CAD', label: 'CAD - Canadian Dollar' },
    { code: 'AUD', label: 'AUD - Australian Dollar' },
    { code: 'JPY', label: 'JPY - Japanese Yen' },
    { code: 'CHF', label: 'CHF - Swiss Franc' },
    { code: 'CNY', label: 'CNY - Chinese Yuan' },
    { code: 'INR', label: 'INR - Indian Rupee' },
    { code: 'BRL', label: 'BRL - Brazilian Real' },
    { code: 'MXN', label: 'MXN - Mexican Peso' },
    { code: 'SGD', label: 'SGD - Singapore Dollar' },
    { code: 'HKD', label: 'HKD - Hong Kong Dollar' },
    { code: 'NOK', label: 'NOK - Norwegian Krone' },
    { code: 'SEK', label: 'SEK - Swedish Krona' },
    { code: 'DKK', label: 'DKK - Danish Krone' },
    { code: 'PLN', label: 'PLN - Polish Zloty' },
    { code: 'TRY', label: 'TRY - Turkish Lira' },
    { code: 'ZAR', label: 'ZAR - South African Rand' },
    { code: 'KRW', label: 'KRW - South Korean Won' },
    { code: 'AED', label: 'AED - UAE Dirham' },
    { code: 'SAR', label: 'SAR - Saudi Riyal' },
    { code: 'NZD', label: 'NZD - New Zealand Dollar' },
    { code: 'ARS', label: 'ARS - Argentine Peso' },
    { code: 'COP', label: 'COP - Colombian Peso' },
    { code: 'IDR', label: 'IDR - Indonesian Rupiah' },
    { code: 'MYR', label: 'MYR - Malaysian Ringgit' },
    { code: 'PHP', label: 'PHP - Philippine Peso' },
    { code: 'THB', label: 'THB - Thai Baht' },
];

const Settings: React.FC = () => {
    const { t } = useTranslation();
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');

    // Profile state
    const [name, setName] = useState(user?.name || '');
    const [homeCurrency, setHomeCurrency] = useState(user?.home_currency || 'USD');
    const [monthlyBudget, setMonthlyBudget] = useState(user?.monthly_budget ? String(user.monthly_budget) : '');
    const [defaultView, setDefaultView] = useState(user?.default_view || 'Grid');
    const [dateFormat, setDateFormat] = useState(user?.date_format || 'DD/MM/YYYY');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Email notification state — backed by user object
    const [emailRenewalEnabled, setEmailRenewalEnabled] = useState(
        user?.email_renewal_enabled !== undefined ? user.email_renewal_enabled : true
    );
    const [emailTrialEnabled, setEmailTrialEnabled] = useState(
        user?.email_trial_enabled !== undefined ? user.email_trial_enabled : true
    );
    const [savingNotifications, setSavingNotifications] = useState(false);

    // Password change state
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [passwordError, setPasswordError] = useState('');
    const [changingPassword, setChangingPassword] = useState(false);

    const showMessage = (type: 'success' | 'error', text: string) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 4000);
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await authAPI.updateProfile({
                name,
                home_currency: homeCurrency,
                monthly_budget: monthlyBudget ? parseFloat(monthlyBudget) : null,
            });
            updateUser(response.user);
            showMessage('success', t('settings.profile.update_success'));
        } catch (error: any) {
            showMessage('error', error.response?.data?.error || t('settings.profile.update_error'));
        } finally {
            setSaving(false);
        }
    };

    const handleUpdatePreferences = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await authAPI.updateProfile({ default_view: defaultView, date_format: dateFormat });
            updateUser(response.user);
            showMessage('success', t('settings.profile.update_success'));
        } catch (error: any) {
            showMessage('error', error.response?.data?.error || t('settings.profile.update_error'));
        } finally {
            setSaving(false);
        }
    };

    const handleSaveEmailNotifications = async () => {
        setSavingNotifications(true);
        try {
            const response = await authAPI.updateProfile({
                email_renewal_enabled: emailRenewalEnabled,
                email_trial_enabled: emailTrialEnabled,
            });
            updateUser(response.user);
            showMessage('success', 'Notification preferences saved.');
        } catch (error: any) {
            showMessage('error', error.response?.data?.error || 'Failed to save notification preferences.');
        } finally {
            setSavingNotifications(false);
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
            await authAPI.changePassword({ current_password: passwords.current, new_password: passwords.new });
            setPasswords({ current: '', new: '', confirm: '' });
            showMessage('success', t('settings.preferences.change_password_success') || 'Password changed successfully!');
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
                await axios.post(`${API_URL}/sms/verify-code`, { phone_number: settings.phone_number, code: settings.code }, { headers: { Authorization: `Bearer ${token}` } });
            } else {
                await axios.put(`${API_URL}/sms/settings`, settings, { headers: { Authorization: `Bearer ${token}` } });
            }
        } catch (error) {
            console.error('Failed to update SMS settings:', error);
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

    const inputClass = "w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors";
    const disabledInputClass = `${inputClass} opacity-50 cursor-not-allowed`;

    return (
        <div className="min-h-screen">
            <Header onAddClick={() => navigate('/dashboard')} />

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                                className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 ${
                                    activeTab === tab.id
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

                {/* Global message */}
                {message && (
                    <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
                        message.type === 'success'
                            ? 'bg-green-500/10 border border-green-500/20 text-green-500'
                            : 'bg-red-500/10 border border-red-500/20 text-red-500'
                    }`}>
                        {message.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                        <p className="text-sm font-medium">{message.text}</p>
                    </div>
                )}

                {/* Tab Content */}
                <div className="space-y-6">

                    {/* Profile Tab */}
                    {activeTab === 'profile' && (
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="card p-6">
                                <h3 className="text-lg font-bold text-foreground mb-4">{t('settings.profile.title')}</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            {t('settings.profile.email')}
                                        </label>
                                        <input
                                            type="email"
                                            value={user?.email || ''}
                                            disabled
                                            className={disabledInputClass}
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
                                            className={inputClass}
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
                                            className={user?.effective_tier === 'BASIC' ? disabledInputClass : inputClass}
                                        >
                                            {CURRENCIES.map(c => (
                                                <option key={c.code} value={c.code}>{c.label}</option>
                                            ))}
                                        </select>
                                        {user?.effective_tier === 'BASIC' && (
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Multi-currency support requires PRO plan.{' '}
                                                <Link to="/upgrade" className="text-primary hover:underline font-bold">Upgrade now</Link>
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            Monthly Budget Cap
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                                                {homeCurrency}
                                            </span>
                                            <input
                                                type="number"
                                                value={monthlyBudget}
                                                onChange={(e) => setMonthlyBudget(e.target.value)}
                                                placeholder="e.g. 100"
                                                min="0"
                                                step="0.01"
                                                className={`${inputClass} pl-14`}
                                            />
                                        </div>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Get a progress bar and warning on your dashboard when you approach this limit. Leave blank to disable.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 bg-primary hover:brightness-110 text-primary-foreground px-6 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? t('settings.saving') : t('settings.save_changes')}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Notifications Tab */}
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
                                <div className="space-y-3 mb-5">
                                    <label className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl cursor-pointer hover:bg-secondary/50 transition-colors border border-border/40">
                                        <div>
                                            <p className="text-sm font-medium text-foreground">{t('settings.notifications.renewal_reminders')}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">Get notified before each subscription renews</p>
                                        </div>
                                        <div className="relative flex-shrink-0 ml-4">
                                            <input
                                                type="checkbox"
                                                checked={emailRenewalEnabled}
                                                onChange={(e) => setEmailRenewalEnabled(e.target.checked)}
                                                className="sr-only peer"
                                            />
                                            <div
                                                onClick={() => setEmailRenewalEnabled(v => !v)}
                                                className={`w-11 h-6 rounded-full cursor-pointer transition-colors ${emailRenewalEnabled ? 'bg-primary' : 'bg-secondary'}`}
                                            >
                                                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 mt-0.5 ${emailRenewalEnabled ? 'translate-x-5 ml-0.5' : 'translate-x-0.5'}`} />
                                            </div>
                                        </div>
                                    </label>
                                    <label className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl cursor-pointer hover:bg-secondary/50 transition-colors border border-border/40">
                                        <div>
                                            <p className="text-sm font-medium text-foreground">{t('settings.notifications.trial_alerts')}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">Get reminded when a free trial is ending</p>
                                        </div>
                                        <div className="relative flex-shrink-0 ml-4">
                                            <div
                                                onClick={() => setEmailTrialEnabled(v => !v)}
                                                className={`w-11 h-6 rounded-full cursor-pointer transition-colors ${emailTrialEnabled ? 'bg-primary' : 'bg-secondary'}`}
                                            >
                                                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 mt-0.5 ${emailTrialEnabled ? 'translate-x-5 ml-0.5' : 'translate-x-0.5'}`} />
                                            </div>
                                        </div>
                                    </label>
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        onClick={handleSaveEmailNotifications}
                                        disabled={savingNotifications}
                                        className="flex items-center gap-2 bg-primary hover:brightness-110 text-primary-foreground px-5 py-2 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 shadow-md shadow-primary/20"
                                    >
                                        <Save className="w-4 h-4" />
                                        {savingNotifications ? 'Saving…' : 'Save Preferences'}
                                    </button>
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

                    {/* Billing Tab */}
                    {activeTab === 'billing' && (
                        <>
                            <PaymentMethodsManager />
                            <ExportReports />
                        </>
                    )}

                    {/* Family Tab */}
                    {activeTab === 'family' && <FamilySettings />}

                    {/* Preferences Tab */}
                    {activeTab === 'preferences' && (
                        <form onSubmit={handleUpdatePreferences} className="space-y-6">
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
                                            className={inputClass}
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
                                            className={inputClass}
                                        >
                                            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                                            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                                            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Change Password */}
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
                                            className={inputClass}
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
                                                className={inputClass}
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
                                                className={inputClass}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end pt-2">
                                        <button
                                            type="submit"
                                            disabled={changingPassword}
                                            className="bg-secondary/40 hover:bg-secondary/60 text-foreground border border-border px-6 py-2 rounded-xl font-bold transition-all disabled:opacity-50"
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
                                    className="flex items-center gap-2 bg-primary hover:brightness-110 text-primary-foreground px-6 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? t('settings.saving') : t('settings.save_changes')}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Settings;
