import React, { useState } from 'react';
import { Bell, Phone, Check, Loader, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { smsAPI } from '../services/api';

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
    const { t } = useTranslation();
    const [phoneNumber, setPhoneNumber] = useState(initialPhone || '');
    const [smsEnabled, setSmsEnabled] = useState(initialEnabled);
    const [reminderDays, setReminderDays] = useState(initialDays);
    const [verificationCode, setVerificationCode] = useState('');
    const [showVerification, setShowVerification] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleSendVerification = async () => {
        if (!phoneNumber || phoneNumber.length < 10) {
            setMessage({ type: 'error', text: t('sms.error_phone') });
            return;
        }

        setLoading(true);
        setMessage(null);
        try {
            await smsAPI.sendVerification(phoneNumber);
            setShowVerification(true);
            setMessage({ type: 'success', text: t('sms.success_sent') });
        } catch (error: any) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || t('sms.error_send')
            });
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        if (verificationCode.length !== 6) {
            setMessage({ type: 'error', text: t('sms.error_code_len') });
            return;
        }

        setLoading(true);
        setMessage(null);
        try {
            const response = await smsAPI.verifyCode(phoneNumber, verificationCode);
            await onUpdate(response.user);
            setMessage({ type: 'success', text: t('sms.success_verified') });
            setShowVerification(false);
        } catch (error: any) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || t('sms.error_code_invalid')
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveSettings = async () => {
        setLoading(true);
        setMessage(null);
        try {
            const response = await smsAPI.updateSettings({
                sms_enabled: smsEnabled,
                sms_reminder_days: reminderDays
            });
            await onUpdate(response.user);
            setMessage({ type: 'success', text: t('sms.success_updated') });
        } catch (error: any) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || t('sms.error_update')
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSendTest = async () => {
        setLoading(true);
        setMessage(null);
        try {
            await smsAPI.sendTest();
            setMessage({ type: 'success', text: t('push.test_success') });
        } catch (error: any) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || t('push.test_error')
            });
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
                    <h3 className="text-lg font-bold text-foreground">{t('sms.title')}</h3>
                    <p className="text-sm text-muted-foreground">{t('sms.description')}</p>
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
                    {t('sms.phone_number')}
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
                            {loading ? <Loader className="w-5 h-5 animate-spin" /> : t('sms.verify')}
                        </button>
                    )}
                    {initialVerified && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                            <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                            <span className="text-sm font-medium text-green-600 dark:text-green-400">{t('sms.verified')}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Verification Code */}
            {showVerification && !initialVerified && (
                <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-blue-700 dark:text-blue-400 mb-3">
                        {t('sms.enter_code', { phone: phoneNumber })}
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
                            {loading ? <Loader className="w-5 h-5 animate-spin" /> : t('common.confirm')}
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
                                    <p className="font-medium text-foreground">{t('sms.enable')}</p>
                                    <p className="text-sm text-muted-foreground">{t('sms.enable_desc')}</p>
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
                                {t('sms.timing')}
                            </label>
                            <select
                                value={reminderDays}
                                onChange={(e) => setReminderDays(Number(e.target.value))}
                                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value={1}>{t('sms.timing_days', { count: 1 })}</option>
                                <option value={2}>{t('sms.timing_days_plural', { count: 2 })}</option>
                                <option value={3}>{t('sms.timing_days_plural', { count: 3 })}</option>
                                <option value={7}>{t('sms.timing_week')}</option>
                            </select>
                        </div>
                    )}

                    {/* Save and Test Buttons */}
                    <div className="flex gap-3">
                        <button
                            onClick={handleSaveSettings}
                            disabled={loading}
                            className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:brightness-110 transition-all font-bold shadow-lg shadow-primary/20 disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader className="w-5 h-5 animate-spin mx-auto" />
                            ) : (
                                t('sms.save')
                            )}
                        </button>
                        <button
                            onClick={handleSendTest}
                            disabled={loading}
                            title={t('push.test_button')}
                            className="px-4 py-3 bg-secondary/20 text-foreground rounded-xl hover:bg-secondary/30 transition-all disabled:opacity-50"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </>
            )}

            {/* Benefits */}
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">📱 {t('sms.why_sms')}</p>
                <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                    <li>• {t('sms.why_sms_benefit1')}</li>
                    <li>• {t('sms.why_sms_benefit2')}</li>
                    <li>• {t('sms.why_sms_benefit3')}</li>
                </ul>
            </div>
        </div>
    );
};

export default SMSSettings;
