import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Loader, RefreshCw, KeyRound, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../services/api';

const Login: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { login } = useAuth();

    // UI States
    const [isResetRequest, setIsResetRequest] = useState(searchParams.get('reset') === 'true');
    const resetToken = searchParams.get('reset_token');

    // Sync URL params to local state if needed (optional but good for Link-based navigation)
    useEffect(() => {
        if (searchParams.get('reset') === 'true') {
            setIsResetRequest(true);
        } else {
            setIsResetRequest(false);
        }
    }, [searchParams]);

    // Form States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Status States
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showResend, setShowResend] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setShowResend(false);
        setMessage('');
        setLoading(true);

        try {
            await login({ email, password });
            let redirect = searchParams.get('redirect');
            if (!redirect && localStorage.getItem('family_invite_token')) {
                redirect = '/join-family';
            }
            navigate(redirect || '/dashboard');
        } catch (err: any) {
            console.error('Login error:', err);
            if (err.response?.status === 403 && err.response?.data?.not_verified) {
                setShowResend(true);
            }
            setError(err.message || t('auth.login_failed'));
        } finally {
            setLoading(false);
        }
    };

    const handleRequestReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);

        try {
            const response = await authAPI.requestPasswordReset(email);
            setMessage(response.message);
        } catch (err: any) {
            console.error('Reset request error:', err);
            setError(err.response?.data?.error || 'Failed to request password reset.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (password !== confirmPassword) {
            setError(t('auth.passwords_dont_match'));
            return;
        }

        setLoading(true);
        try {
            const response = await authAPI.resetPassword(resetToken!, password);
            setMessage(response.message);
            setTimeout(() => {
                setSearchParams({});
                setMessage('');
                setPassword('');
                setConfirmPassword('');
            }, 3000);
        } catch (err: any) {
            console.error('Reset password error:', err);
            setError(err.response?.data?.error || 'Failed to reset password.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResendLoading(true);
        setMessage('');
        try {
            const response = await authAPI.resendVerification(email);
            setMessage(response.message);
            setShowResend(false);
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
        <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-background">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[120px] animate-pulse pointer-events-none" />

            <div className="max-w-md w-full relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="text-center mb-10">
                    <img
                        src="/logo.png"
                        alt="SubTracker Logo"
                        className="h-32 mx-auto mb-6 transform hover:scale-110 transition-transform duration-500 drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]"
                    />
                    <h2 className="text-4xl font-extrabold text-foreground mb-3 tracking-tight">
                        {renderTitle()}
                    </h2>
                    <p className="text-muted-foreground font-medium">
                        {renderSubtitle()}
                    </p>
                </div>

                <div className="card p-8 backdrop-blur-xl border-white/10 shadow-2xl">
                    {/* RESET PASSWORD FORM */}
                    {resetToken ? (
                        <form onSubmit={handleResetPassword} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-muted-foreground mb-2 ml-1 flex items-center gap-2">
                                    <Lock className="w-4 h-4 text-primary" />
                                    {t('auth.new_password')}
                                </label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="input-field"
                                    placeholder="••••••••"
                                    disabled={loading}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-muted-foreground mb-2 ml-1 flex items-center gap-2">
                                    <Lock className="w-4 h-4 text-primary" />
                                    {t('auth.confirm_new_password')}
                                </label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="input-field"
                                    placeholder="••••••••"
                                    disabled={loading}
                                />
                            </div>

                            {error && (
                                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-medium">
                                    <div className="w-1.5 h-1.5 bg-destructive rounded-full" />
                                    {error}
                                </div>
                            )}

                            {message && (
                                <div className="bg-green-500/10 border border-green-500/20 text-green-500 px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-medium">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                    {message}
                                </div>
                            )}

                            <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-lg">
                                {loading ? <Loader className="w-5 h-5 animate-spin mx-auto" /> : t('auth.reset_password')}
                            </button>

                            <button type="button" onClick={() => setSearchParams({})} className="text-muted-foreground text-sm hover:text-primary transition-colors flex items-center gap-2 mx-auto">
                                <ArrowLeft className="w-4 h-4" /> {t('auth.back_to_login')}
                            </button>
                        </form>
                    ) : isResetRequest ? (
                        /* REQUEST RESET FORM */
                        <form onSubmit={handleRequestReset} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-muted-foreground mb-2 ml-1 flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-primary" />
                                    {t('auth.email_address')}
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="input-field"
                                    placeholder="you@example.com"
                                    disabled={loading}
                                />
                            </div>

                            {error && (
                                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-medium">
                                    <div className="w-1.5 h-1.5 bg-destructive rounded-full" />
                                    {error}
                                </div>
                            )}

                            {message && (
                                <div className="bg-green-500/10 border border-green-500/20 text-green-500 px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-medium">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                    {message}
                                </div>
                            )}

                            <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-lg">
                                {loading ? <Loader className="w-5 h-5 animate-spin mx-auto" /> : t('auth.send_reset_link')}
                            </button>

                            {localStorage.getItem('family_invite_token') && (
                                <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl text-xs text-center space-y-2">
                                    <p className="text-muted-foreground font-medium">
                                        {t('family.new_user_hint') || "New to SubTracker? Create an account first to accept the invitation."}
                                    </p>
                                    <Link to="/register?redirect=/join-family" className="text-primary font-bold hover:underline block">
                                        {t('auth.create_account')}
                                    </Link>
                                </div>
                            )}

                            <button type="button" onClick={() => setSearchParams({})} className="text-muted-foreground text-sm hover:text-primary transition-colors flex items-center gap-2 mx-auto">
                                <ArrowLeft className="w-4 h-4" /> {t('auth.back_to_login')}
                            </button>
                        </form>
                    ) : (
                        /* LOGIN FORM */
                        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                            <div>
                                <label htmlFor="email" className="block text-sm font-semibold text-muted-foreground mb-2 ml-1 flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-primary" />
                                    {t('auth.email_address')}
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="input-field"
                                    placeholder="you@example.com"
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-sm font-semibold text-muted-foreground mb-2 ml-1 flex items-center gap-2">
                                    <Lock className="w-4 h-4 text-primary" />
                                    {t('auth.password')}
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="input-field"
                                    placeholder="••••••••"
                                    disabled={loading}
                                />
                            </div>

                            {error && (
                                <div className="space-y-3">
                                    <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-medium">
                                        <div className="w-1.5 h-1.5 bg-destructive rounded-full" />
                                        {error}
                                    </div>
                                </div>
                            )}

                            {(showResend || (error && error.includes('verified'))) && (
                                <div className="flex flex-col gap-3 px-1">
                                    <button
                                        type="button"
                                        onClick={handleResend}
                                        disabled={resendLoading}
                                        className="text-primary text-sm font-bold hover:brightness-125 transition-all flex items-center gap-2 w-fit"
                                    >
                                        {resendLoading ? (
                                            <Loader className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                            <RefreshCw className="w-3.5 h-3.5" />
                                        )}
                                        {t('auth.resend_activation')}
                                    </button>
                                </div>
                            )}

                            <div className="flex justify-between items-center px-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchParams({ reset: 'true' });
                                        setIsResetRequest(true);
                                    }}
                                    className="text-primary text-sm font-bold hover:brightness-125 transition-all flex items-center gap-2"
                                >
                                    <KeyRound className="w-3.5 h-3.5" />
                                    {t('auth.forgot_password')}
                                </button>
                            </div>

                            {message && (
                                <div className="bg-green-500/10 border border-green-500/20 text-green-500 px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-medium">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                    {message}
                                </div>
                            )}

                            <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-lg">
                                {loading ? <Loader className="w-5 h-5 animate-spin mx-auto" /> : t('auth.log_in')}
                            </button>
                        </form>
                    )}

                    <div className="mt-8 text-center">
                        <p className="text-muted-foreground text-sm font-medium">
                            {t('auth.dont_have_account')}{' '}
                            <Link to="/register" className="text-primary hover:brightness-125 font-bold underline-offset-4 hover:underline transition-all">
                                {t('auth.create_account')}
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
