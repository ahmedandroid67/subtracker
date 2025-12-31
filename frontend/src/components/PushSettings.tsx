import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Bell, BellOff, Send, Loader, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const PushSettings: React.FC = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [permission, setPermission] = useState<NotificationPermission>(Notification.permission);

    const isBasic = user?.effective_tier === 'BASIC';

    useEffect(() => {
        checkSubscription();
    }, []);

    const checkSubscription = async () => {
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
            setError(t('push.not_supported'));
            return;
        }

        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        setIsSubscribed(!!subscription);
    };

    const urlBase64ToUint8Array = (base64String: string) => {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/-/g, '+')
            .replace(/_/g, '/');

        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);

        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    };

    const subscribe = async () => {
        setLoading(true);
        setError(null);
        try {
            const permission = await Notification.requestPermission();
            setPermission(permission);
            if (permission !== 'granted') {
                throw new Error(t('push.permission_denied'));
            }

            const registration = await navigator.serviceWorker.ready;

            // Get VAPID public key from backend
            const token = localStorage.getItem('token');
            const { data: { publicKey } } = await axios.get(`${API_URL}/notifications/push/vapid-public-key`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(publicKey)
            });

            // Send subscription to backend
            await axios.post(`${API_URL}/notifications/push/subscribe`, subscription, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setIsSubscribed(true);
        } catch (err: any) {
            console.error('Push subscription failed:', err);
            setError(err.message || t('push.test_error'));
        } finally {
            setLoading(false);
        }
    };

    const testPush = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/notifications/push/test`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert(t('push.test_success'));
        } catch (err: any) {
            setError(t('push.test_error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card p-6">
            <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-primary/10 rounded-lg">
                    <Bell className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-foreground">{t('push.title')}</h3>
                    <p className="text-sm text-muted-foreground">{t('push.description')}</p>
                </div>
            </div>

            <div className="space-y-4">
                {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg border border-red-100 dark:border-red-900/30">
                        {error}
                    </div>
                )}

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-border/50">
                    <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${isSubscribed ? 'bg-green-100 dark:bg-green-900/20 text-green-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'}`}>
                            {isSubscribed ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
                        </div>
                        <div>
                            <p className="font-medium text-foreground">
                                {isSubscribed ? t('push.enabled') : t('push.disabled')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {permission === 'default' && t('push.enable_desc')}
                                {permission === 'denied' && t('push.blocked_desc')}
                                {isSubscribed && t('push.cross_device_desc')}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto">
                        {!isSubscribed ? (
                            <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                                <button
                                    onClick={subscribe}
                                    disabled={loading || permission === 'denied' || isBasic}
                                    className="flex-1 sm:flex-none px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />}
                                    {t('push.enable_button')}
                                </button>
                                {isBasic && (
                                    <Link to="/upgrade" className="text-[10px] text-primary hover:underline flex items-center gap-1 font-bold">
                                        <Zap className="w-2.5 h-2.5" />
                                        PRO Feature
                                    </Link>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                                <button
                                    onClick={testPush}
                                    disabled={loading || isBasic}
                                    className="flex-1 sm:flex-none px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors flex items-center justify-center gap-2"
                                >
                                    {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    {t('push.test_button')}
                                </button>
                                {isBasic && (
                                    <Link to="/upgrade" className="text-[10px] text-primary hover:underline flex items-center gap-1 font-bold">
                                        <Zap className="w-2.5 h-2.5" />
                                        PRO Feature
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="text-xs text-muted-foreground px-1">
                    <p>{t('push.footer_desc')}</p>
                </div>
            </div>
        </div>
    );
};

export default PushSettings;
