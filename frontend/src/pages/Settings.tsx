import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import SMSSettings from '../components/SMSSettings';
import PushSettings from '../components/PushSettings';
import PaymentMethodsManager from '../components/PaymentMethodsManager';
import { User, Bell, Globe, CreditCard } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Settings: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');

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
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'billing', label: 'Billing', icon: CreditCard },
        { id: 'preferences', label: 'Preferences', icon: Globe },
    ];

    return (
        <div className="min-h-screen">
            <Header onAddClick={() => navigate('/dashboard')} />

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
                    <p className="text-muted-foreground">Manage your account and preferences</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 border-b border-border mb-8">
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
                        <div className="card p-6">
                            <h3 className="text-lg font-bold text-foreground mb-4">Profile Information</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={user?.email || ''}
                                        disabled
                                        className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white opacity-50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">
                                        Name
                                    </label>
                                    <input
                                        type="text"
                                        value={user?.name || ''}
                                        placeholder="Your name"
                                        className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">
                                        Home Currency
                                    </label>
                                    <select
                                        value={user?.home_currency || 'USD'}
                                        className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                    >
                                        <option value="USD">USD - US Dollar</option>
                                        <option value="EUR">EUR - Euro</option>
                                        <option value="GBP">GBP - British Pound</option>
                                        <option value="CAD">CAD - Canadian Dollar</option>
                                    </select>
                                </div>
                            </div>
                        </div>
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
                                        <h3 className="text-lg font-bold text-foreground">Email Notifications</h3>
                                        <p className="text-sm text-muted-foreground">Manage email alert preferences</p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                        <span className="text-foreground">Renewal reminders</span>
                                        <input type="checkbox" defaultChecked className="w-5 h-5 text-primary" />
                                    </label>
                                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                        <span className="text-foreground">Trial ending alerts</span>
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
                        <PaymentMethodsManager />
                    )}

                    {activeTab === 'preferences' && (
                        <div className="card p-6">
                            <h3 className="text-lg font-bold text-foreground mb-4">App Preferences</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">
                                        Default View
                                    </label>
                                    <select className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary">
                                        <option>Grid View</option>
                                        <option>List View</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">
                                        Date Format
                                    </label>
                                    <select className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary">
                                        <option>MM/DD/YYYY</option>
                                        <option>DD/MM/YYYY</option>
                                        <option>YYYY-MM-DD</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Settings;
