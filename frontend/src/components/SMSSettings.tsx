import React, { useState } from 'react';
import { Bell, Phone, Check, X, Loader } from 'lucide-react';

interface SMSSettingsProps {
    phoneNumber: string | null;
    phoneVerified: boolean;
    smsEnabled: boolean;
    smsReminderDays: number;
    onUpdate: (settings: any) => Promise<void>;
}

const SMSSettings: React.FC<SMSSettingsProps> = ({
    phoneNumber: initialPhone,
    phoneVerified: initialVerified,
    smsEnabled: initialEnabled,
    smsReminderDays: initialDays,
    onUpdate
}) => {
    const [phoneNumber, setPhoneNumber] = useState(initialPhone || '');
    const [smsEnabled, setSmsEnabled] = useState(initialEnabled);
    const [reminderDays, setReminderDays] = useState(initialDays);
    const [verificationCode, setVerificationCode] = useState('');
    const [showVerification, setShowVerification] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleSendVerification = async () => {
        if (!phoneNumber || phoneNumber.length < 10) {
            setMessage({ type: 'error', text: 'Please enter a valid phone number' });
            return;
        }

        setLoading(true);
        try {
            // TODO: Call API to send verification code
            console.log('Sending verification to:', phoneNumber);
            setShowVerification(true);
            setMessage({ type: 'success', text: 'Verification code sent!' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to send verification code' });
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        if (verificationCode.length !== 6) {
            setMessage({ type: 'error', text: 'Please enter the 6-digit code' });
            return;
        }

        setLoading(true);
        try {
            // TODO: Call API to verify code
            console.log('Verifying code:', verificationCode);
            await onUpdate({
                phone_number: phoneNumber,
                phone_verified: true,
                sms_enabled: smsEnabled,
                sms_reminder_days: reminderDays
            });
            setMessage({ type: 'success', text: 'Phone verified successfully!' });
            setShowVerification(false);
        } catch (error) {
            setMessage({ type: 'error', text: 'Invalid verification code' });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveSettings = async () => {
        setLoading(true);
        try {
            await onUpdate({
                sms_enabled: smsEnabled,
                sms_reminder_days: reminderDays
            });
            setMessage({ type: 'success', text: 'Settings updated!' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update settings' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card p-6">
            <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-primary/10 rounded-lg">
                    <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-foreground">SMS Notifications</h3>
                    <p className="text-sm text-muted-foreground">Get text reminders before renewals</p>
                </div>
            </div>

            {/* Message Alert */}
            {message && (
                <div className={`mb-4 p-3 rounded-lg ${message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'}`}>
                    <p className="text-sm">{message.text}</p>
                </div>
            )}

            {/* Phone Number Input */}
            <div className="mb-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                    Phone Number
                </label>
                <div className="flex gap-2">
                    <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+1 (555) 123-4567"
                        disabled={initialVerified}
                        className="flex-1 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
                    />
                    {!initialVerified && (
                        <button
                            onClick={handleSendVerification}
                            disabled={loading}
                            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 transition-all font-medium disabled:opacity-50"
                        >
                            {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Verify'}
                        </button>
                    )}
                    {initialVerified && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                            <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                            <span className="text-sm font-medium text-green-600 dark:text-green-400">Verified</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Verification Code */}
            {showVerification && !initialVerified && (
                <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-blue-700 dark:text-blue-400 mb-3">
                        Enter the 6-digit code sent to {phoneNumber}
                    </p>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="000000"
                            maxLength={6}
                            className="flex-1 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <button
                            onClick={handleVerifyCode}
                            disabled={loading || verificationCode.length !== 6}
                            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 transition-all font-medium disabled:opacity-50"
                        >
                            {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Confirm'}
                        </button>
                    </div>
                </div>
            )}

            {/* SMS Settings - Only show if verified */}
            {initialVerified && (
                <>
                    {/* Enable SMS Toggle */}
                    <div className="mb-6">
                        <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                            <div className="flex items-center gap-3">
                                <Bell className="w-5 h-5 text-primary" />
                                <div>
                                    <p className="font-medium text-foreground">Enable SMS Notifications</p>
                                    <p className="text-sm text-muted-foreground">Receive text alerts for renewals</p>
                                </div>
                            </div>
                            <input
                                type="checkbox"
                                checked={smsEnabled}
                                onChange={(e) => setSmsEnabled(e.target.checked)}
                                className="w-5 h-5 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2"
                            />
                        </label>
                    </div>

                    {/* Reminder Days */}
                    {smsEnabled && (
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-foreground mb-2">
                                Reminder Timing
                            </label>
                            <select
                                value={reminderDays}
                                onChange={(e) => setReminderDays(Number(e.target.value))}
                                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value={1}>Text me 1 day before renewal</option>
                                <option value={2}>Text me 2 days before renewal</option>
                                <option value={3}>Text me 3 days before renewal</option>
                                <option value={7}>Text me 1 week before renewal</option>
                            </select>
                        </div>
                    )}

                    {/* Save Button */}
                    <button
                        onClick={handleSaveSettings}
                        disabled={loading}
                        className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:brightness-110 transition-all font-medium disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader className="w-5 h-5 animate-spin mx-auto" />
                        ) : (
                            'Save SMS Settings'
                        )}
                    </button>
                </>
            )}

            {/* Benefits */}
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">📱 Why SMS?</p>
                <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                    <li>• 98% open rate (vs 20% for email)</li>
                    <li>• Read within 3 minutes on average</li>
                    <li>• Never miss a renewal deadline</li>
                </ul>
            </div>
        </div>
    );
};

export default SMSSettings;
