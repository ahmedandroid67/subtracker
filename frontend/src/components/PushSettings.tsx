import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bell, BellOff, Send, Loader } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const PushSettings: React.FC = () => {
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [permission, setPermission] = useState<NotificationPermission>(Notification.permission);

    useEffect(() => {
        checkSubscription();
    }, []);

    const checkSubscription = async () => {
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
            setError('Push notifications are not supported in this browser.');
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
                throw new Error('Permission not granted for notifications');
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
            setError(err.message || 'Failed to subscribe to push notifications');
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
            alert('Test push notification sent!');
        } catch (err: any) {
            setError('Failed to send test notification');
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
                    <h3 className="text-lg font-bold text-foreground">Browser Push Notifications</h3>
                    <p className="text-sm text-muted-foreground">Receive real-time alerts on your device</p>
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
                                {isSubscribed ? 'Notifications Enabled' : 'Notifications Disabled'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {permission === 'default' && 'Click to enable browser alerts'}
                                {permission === 'denied' && 'Blocked in browser settings'}
                                {isSubscribed && 'Supporting cross-device notifications'}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto">
                        {!isSubscribed ? (
                            <button
                                onClick={subscribe}
                                disabled={loading || permission === 'denied'}
                                className="flex-1 sm:flex-none px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />}
                                Enable
                            </button>
                        ) : (
                            <button
                                onClick={testPush}
                                disabled={loading}
                                className="flex-1 sm:flex-none px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                Test
                            </button>
                        )}
                    </div>
                </div>

                <div className="text-xs text-muted-foreground px-1">
                    <p>Browser push notifications work even when the app is closed. This turns SubTracker into a powerful native-like experience.</p>
                </div>
            </div>
        </div>
    );
};

export default PushSettings;
