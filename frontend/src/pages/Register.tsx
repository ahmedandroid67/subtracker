import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { familyAPI } from '../services/api';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../services/api';
import { UserPlus, Mail, Lock, User, DollarSign, Loader, RefreshCw, KeyRound } from 'lucide-react';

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

const Register: React.FC = () => {
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        home_currency: 'USD',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [isRegisteredButUnverified, setIsRegisteredButUnverified] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [resendMessage, setResendMessage] = useState('');

    React.useEffect(() => {
        const checkInvite = async () => {
            const token = localStorage.getItem('family_invite_token');
            if (token) {
                try {
                    const invite = await familyAPI.getInviteDetail(token);
                    setFormData(prev => ({ ...prev, email: invite.email }));
                } catch (error) {
                    console.error('Error fetching invite detail:', error);
                }
            }
        };
        checkInvite();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleResend = async () => {
        setResendLoading(true);
        setResendMessage('');
        try {
            const response = await authAPI.resendVerification(formData.email);
            setResendMessage(response.message);
            setIsRegisteredButUnverified(false);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to resend verification link.');
        } finally {
            setResendLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsRegisteredButUnverified(false);
        setResendMessage('');
        setLoading(true);

        // Validation
        if (formData.password !== formData.confirmPassword) {
            setError(t('auth.passwords_dont_match'));
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError(t('auth.password_too_short'));
            setLoading(false);
            return;
        }

        try {
            await register({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                home_currency: formData.home_currency,
            });
            setSuccess(true);
        } catch (err: any) {
            console.error("Register caught error:", err);
            if (err.response?.status === 409) {
                // Email already exists
                if (err.response.data.is_verified === false) {
                    setIsRegisteredButUnverified(true);
                }
            }
            setError(err.message || t('auth.registration_failed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden bg-background">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse pointer-events-none" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[120px] animate-pulse pointer-events-none" />

            <div className="max-w-md w-full relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Logo/Header */}
                <div className="text-center mb-10">
                    <img
                        src="/logo.png"
                        alt="SubTracker Logo"
                        className="h-20 mx-auto mb-6 transform hover:scale-110 transition-transform duration-500 drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]"
                    />
                    <h2 className="text-4xl font-extrabold text-foreground mb-3 tracking-tight">
                        {success ? t('auth.verify_your_email') : t('auth.create_account')}
                    </h2>
                    <p className="text-muted-foreground font-medium">
                        {success ? t('auth.verification_sent_desc') : t('auth.track_all')}
                    </p>
                </div>

                {/* Register Form */}
                <div className="card p-8 backdrop-blur-xl border-white/10 shadow-2xl">
                    {success ? (
                        <div className="text-center space-y-6">
                            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Mail className="w-10 h-10 text-primary animate-bounce" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-foreground">Check your inbox!</h3>
                                <p className="text-muted-foreground">
                                    We've sent a verification link to <span className="text-primary font-semibold">{formData.email}</span>.
                                    Please click the link to activate your account.
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    const redirect = searchParams.get('redirect');
                                    window.location.href = redirect || '/dashboard';
                                }}
                                className="btn-primary w-full inline-block py-4 text-center mt-6"
                            >
                                {t('auth.back_to_login')}
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                            <div>
                                <label htmlFor="name" className="block text-sm font-semibold text-muted-foreground mb-1.5 ml-1 flex items-center gap-2">
                                    <User className="w-4 h-4 text-primary" />
                                    {t('auth.full_name')}
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="input-field"
                                    placeholder="John Doe"
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label htmlFor="email" className="block text-sm font-semibold text-muted-foreground mb-1.5 ml-1 flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-primary" />
                                    {t('auth.email_address')}
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="input-field"
                                    placeholder="you@example.com"
                                    disabled={loading}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="password" className="block text-sm font-semibold text-muted-foreground mb-1.5 ml-1 flex items-center gap-2">
                                        <Lock className="w-4 h-4 text-primary" />
                                        {t('auth.password')}
                                    </label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        className="input-field"
                                        placeholder="••••••••"
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="confirmPassword" className="block text-sm font-semibold text-muted-foreground mb-1.5 ml-1 flex items-center gap-2">
                                        <Lock className="w-4 h-4 text-primary" />
                                        {t('common.confirm')}
                                    </label>
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type="password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                        className="input-field"
                                        placeholder="••••••••"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="home_currency" className="block text-sm font-semibold text-muted-foreground mb-1.5 ml-1 flex items-center gap-2">
                                    <DollarSign className="w-4 h-4 text-primary" />
                                    {t('auth.home_currency')}
                                </label>
                                <select
                                    id="home_currency"
                                    name="home_currency"
                                    value={formData.home_currency}
                                    onChange={handleChange}
                                    className="input-field appearance-none"
                                    disabled={loading}
                                >
                                    {CURRENCIES.map((currency) => (
                                        <option key={currency.code} value={currency.code}>
                                            {currency.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {error && (
                                <div className="space-y-3">
                                    <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-medium">
                                        <div className="w-1.5 h-1.5 bg-destructive rounded-full" />
                                        {error}
                                    </div>

                                    {(isRegisteredButUnverified || (error && error.toLowerCase().includes('already registered'))) && (
                                        <div className="flex flex-col gap-2 ml-1">
                                            <button
                                                type="button"
                                                onClick={handleResend}
                                                disabled={resendLoading}
                                                className="text-primary text-sm font-bold hover:brightness-125 transition-all flex items-center gap-2"
                                            >
                                                {resendLoading ? (
                                                    <Loader className="w-3.5 h-3.5 animate-spin" />
                                                ) : (
                                                    <RefreshCw className="w-3.5 h-3.5" />
                                                )}
                                                {t('auth.resend_activation')}
                                            </button>
                                            <Link
                                                to="/login?reset=true"
                                                className="text-primary text-sm font-bold hover:brightness-125 transition-all flex items-center gap-2"
                                            >
                                                <KeyRound className="w-3.5 h-3.5" />
                                                {t('auth.forgot_password')}
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            )}

                            {resendMessage && (
                                <div className="bg-green-500/10 border border-green-500/20 text-green-500 px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-medium">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                    {resendMessage}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full flex items-center justify-center py-4 text-lg shadow-xl shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all mt-4"
                            >
                                {loading ? (
                                    <>
                                        <Loader className="w-5 h-5 mr-2 animate-spin" />
                                        {t('auth.creating_account')}
                                    </>
                                ) : (
                                    <>
                                        <UserPlus className="w-5 h-5 mr-2" />
                                        {t('auth.create_account')}
                                    </>
                                )}
                            </button>
                        </form>
                    )}

                    {!success && (
                        <div className="mt-8 text-center">
                            <p className="text-muted-foreground text-sm font-medium">
                                {t('auth.already_have_account')}{' '}
                                <Link to="/login" className="text-primary hover:brightness-125 font-bold underline-offset-4 hover:underline transition-all">
                                    {t('auth.log_in')}
                                </Link>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Register;
