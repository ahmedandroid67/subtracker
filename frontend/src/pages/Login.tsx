import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Loader, RefreshCw, KeyRound, ArrowLeft, TrendingDown, Bell, BarChart2, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../services/api';

const features = [
    { icon: TrendingDown, title: 'Track Every Subscription', desc: 'Never forget a renewal again. See all your services in one clean dashboard.' },
    { icon: BarChart2, title: 'Spending Analytics', desc: 'Visualize where your money goes with beautiful charts and monthly trends.' },
    { icon: Bell, title: 'Smart Reminders', desc: 'Get notified before renewals — via email, SMS, or push notification.' },
    { icon: Shield, title: 'Family Plans', desc: 'Share subscriptions and track costs across your whole household.' },
];

const Login: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { login } = useAuth();

    const [isResetRequest, setIsResetRequest] = useState(searchParams.get('reset') === 'true');
    const resetToken = searchParams.get('reset_token');

    useEffect(() => {
        setIsResetRequest(searchParams.get('reset') === 'true');
    }, [searchParams]);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showResend, setShowResend] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setShowResend(false); setMessage(''); setLoading(true);
        try {
            await login({ email, password });
            let redirect = searchParams.get('redirect');
            if (!redirect && localStorage.getItem('family_invite_token')) redirect = '/join-family';
            navigate(redirect || '/dashboard');
        } catch (err: any) {
            if (err.response?.status === 403 && err.response?.data?.not_verified) setShowResend(true);
            setError(err.message || t('auth.login_failed'));
        } finally {
            setLoading(false);
        }
    };

    const handleRequestReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);
        try {
            const response = await authAPI.requestPasswordReset(email);
            setMessage(response.message);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to request password reset.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setMessage('');
        if (password !== confirmPassword) { setError(t('auth.passwords_dont_match')); return; }
        setLoading(true);
        try {
            const response = await authAPI.resetPassword(resetToken!, password);
            setMessage(response.message);
            setTimeout(() => { setSearchParams({}); setMessage(''); setPassword(''); setConfirmPassword(''); }, 3000);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to reset password.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResendLoading(true); setMessage('');
        try {
            const response = await authAPI.resendVerification(email);
            setMessage(response.message); setShowResend(false);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to resend verification link.');
        } finally {
            setResendLoading(false);
        }
    };

    const renderTitle = () => {
        if (resetToken) return t('auth.reset_password');
        if (isResetRequest) return t('auth.forgot_password');
        return t('auth.welcome_back');
    };

    const renderSubtitle = () => {
        if (resetToken) return t('auth.reset_password_desc');
        if (isResetRequest) return t('auth.forgot_password_desc');
        return t('auth.track_all');
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Panel — Brand / Feature Showcase */}
            <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden flex-col justify-between p-12"
                style={{ background: 'linear-gradient(145deg, #1a0f2e 0%, #2d1657 40%, #1e1145 70%, #0f0a1e 100%)' }}>

                {/* Decorative blobs */}
                <div className="absolute top-[-15%] left-[-15%] w-[55%] h-[55%] bg-violet-600/25 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-pink-600/20 rounded-full blur-[100px]" />
                <div className="absolute top-[40%] right-[5%] w-[30%] h-[30%] bg-teal-400/10 rounded-full blur-[80px]" />

                {/* Logo */}
                <div className="relative z-10 flex items-center gap-3">
                    <img src="/logo.png" alt="SubTracker" className="h-11 w-auto drop-shadow-xl" />
                    <span className="text-white text-2xl font-extrabold tracking-tight">SubTracker</span>
                </div>

                {/* Headline + features */}
                <div className="relative z-10 space-y-10">
                    <div>
                        <h1 className="text-5xl font-black text-white leading-tight mb-4">
                            Take control of<br />
                            <span style={{ background: 'linear-gradient(90deg, #4ade80, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                your subscriptions
                            </span>
                        </h1>
                        <p className="text-white/60 text-lg leading-relaxed max-w-md">
                            Stop overpaying. Track every service, spot unused subscriptions, and take back your budget.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {features.map(({ icon: Icon, title, desc }) => (
                            <div key={title} className="flex items-start gap-4 group">
                                <div className="mt-0.5 p-2.5 rounded-xl shrink-0"
                                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
                                    <Icon className="w-5 h-5 text-teal-400" />
                                </div>
                                <div>
                                    <p className="text-white font-semibold text-sm">{title}</p>
                                    <p className="text-white/50 text-xs leading-relaxed mt-0.5">{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom tagline */}
                <div className="relative z-10">
                    <p className="text-white/30 text-xs">
                        Trusted by thousands of users worldwide
                    </p>
                </div>
            </div>

            {/* Right Panel — Form */}
            <div className="flex-1 flex items-center justify-center px-6 py-12 bg-background relative overflow-hidden">
                {/* Subtle background glow on mobile / light mode */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

                <div className="max-w-[420px] w-full relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Mobile logo */}
                    <div className="lg:hidden text-center mb-8">
                        <img src="/logo.png" alt="SubTracker" className="h-16 mx-auto mb-3" />
                        <span className="text-foreground text-xl font-extrabold tracking-tight">SubTracker</span>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-extrabold text-foreground mb-1.5 tracking-tight">{renderTitle()}</h2>
                        <p className="text-muted-foreground">{renderSubtitle()}</p>
                    </div>

                    <div className="bg-card rounded-2xl border border-border/60 shadow-xl p-8"
                        style={{ boxShadow: '0 4px 40px hsl(262 80% 55% / 0.08), 0 1px 3px rgba(0,0,0,0.06)' }}>

                        {/* RESET PASSWORD FORM */}
                        {resetToken ? (
                            <form onSubmit={handleResetPassword} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-1.5 flex items-center gap-2">
                                        <Lock className="w-3.5 h-3.5 text-primary" />{t('auth.new_password')}
                                    </label>
                                    <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                                        required className="input-field" placeholder="••••••••" disabled={loading} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-1.5 flex items-center gap-2">
                                        <Lock className="w-3.5 h-3.5 text-primary" />{t('auth.confirm_new_password')}
                                    </label>
                                    <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                                        required className="input-field" placeholder="••••••••" disabled={loading} />
                                </div>
                                {error && <AlertBox type="error">{error}</AlertBox>}
                                {message && <AlertBox type="success">{message}</AlertBox>}
                                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
                                    {loading ? <Loader className="w-5 h-5 animate-spin mx-auto" /> : t('auth.reset_password')}
                                </button>
                                <BackToLogin onClick={() => setSearchParams({})} />
                            </form>
                        ) : isResetRequest ? (
                            /* REQUEST RESET FORM */
                            <form onSubmit={handleRequestReset} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-1.5 flex items-center gap-2">
                                        <Mail className="w-3.5 h-3.5 text-primary" />{t('auth.email_address')}
                                    </label>
                                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                                        required className="input-field" placeholder="you@example.com" disabled={loading} />
                                </div>
                                {error && <AlertBox type="error">{error}</AlertBox>}
                                {message && <AlertBox type="success">{message}</AlertBox>}
                                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
                                    {loading ? <Loader className="w-5 h-5 animate-spin mx-auto" /> : t('auth.send_reset_link')}
                                </button>
                                <BackToLogin onClick={() => setSearchParams({})} />
                            </form>
                        ) : (
                            /* LOGIN FORM */
                            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-semibold text-foreground mb-1.5 flex items-center gap-2">
                                        <Mail className="w-3.5 h-3.5 text-primary" />{t('auth.email_address')}
                                    </label>
                                    <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)}
                                        required className="input-field" placeholder="you@example.com" disabled={loading} />
                                </div>
                                <div>
                                    <label htmlFor="password" className="block text-sm font-semibold text-foreground mb-1.5 flex items-center gap-2">
                                        <Lock className="w-3.5 h-3.5 text-primary" />{t('auth.password')}
                                    </label>
                                    <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)}
                                        required className="input-field" placeholder="••••••••" disabled={loading} />
                                </div>

                                {error && (
                                    <div className="space-y-2">
                                        <AlertBox type="error">{error}</AlertBox>
                                        {(showResend || error.includes('verified')) && (
                                            <button type="button" onClick={handleResend} disabled={resendLoading}
                                                className="text-primary text-sm font-semibold hover:underline flex items-center gap-1.5">
                                                {resendLoading ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                                                {t('auth.resend_activation')}
                                            </button>
                                        )}
                                    </div>
                                )}

                                {message && <AlertBox type="success">{message}</AlertBox>}

                                <div className="flex justify-end">
                                    <button type="button"
                                        onClick={() => { setSearchParams({ reset: 'true' }); setIsResetRequest(true); }}
                                        className="text-primary text-sm font-semibold hover:underline flex items-center gap-1.5">
                                        <KeyRound className="w-3.5 h-3.5" />{t('auth.forgot_password')}
                                    </button>
                                </div>

                                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base font-semibold">
                                    {loading ? <Loader className="w-5 h-5 animate-spin mx-auto" /> : t('auth.log_in')}
                                </button>
                            </form>
                        )}

                        <div className="mt-7 pt-6 border-t border-border/50 text-center">
                            <p className="text-muted-foreground text-sm">
                                {t('auth.dont_have_account')}{' '}
                                <Link to="/register" className="text-primary font-semibold hover:underline underline-offset-4 transition-all">
                                    {t('auth.create_account')}
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AlertBox: React.FC<{ type: 'error' | 'success'; children: React.ReactNode }> = ({ type, children }) => (
    <div className={`px-4 py-3 rounded-xl text-sm flex items-center gap-2.5 font-medium border ${
        type === 'error'
            ? 'bg-destructive/8 border-destructive/20 text-destructive'
            : 'bg-green-500/8 border-green-500/20 text-green-600 dark:text-green-400'
    }`}>
        <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${type === 'error' ? 'bg-destructive' : 'bg-green-500'}`} />
        {children}
    </div>
);

const BackToLogin: React.FC<{ onClick: () => void }> = ({ onClick }) => (
    <button type="button" onClick={onClick}
        className="text-muted-foreground text-sm hover:text-primary transition-colors flex items-center gap-1.5 mx-auto">
        <ArrowLeft className="w-4 h-4" /> Back to login
    </button>
);

export default Login;
