import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, Loader, RefreshCw, KeyRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../services/api';

const Login: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showResend, setShowResend] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [resendMessage, setResendMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setShowResend(false);
        setResendMessage('');
        setLoading(true);

        try {
            await login({ email, password });
            navigate('/dashboard');
        } catch (err: any) {
            // Check if backend returned not_verified: True
            if (err.response?.status === 403 && err.response?.data?.not_verified) {
                setShowResend(true);
            }
            setError(err.message || t('auth.login_failed'));
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResendLoading(true);
        setResendMessage('');
        try {
            const response = await authAPI.resendVerification(email);
            setResendMessage(response.message);
            setShowResend(false);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to resend verification link.');
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-background">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[120px] animate-pulse" />

            <div className="max-w-md w-full relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Logo/Header */}
                <div className="text-center mb-10">
                    <img
                        src="/logo.png"
                        alt="SubTracker Logo"
                        className="h-20 mx-auto mb-6 transform hover:scale-110 transition-transform duration-500 drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]"
                    />
                    <h2 className="text-4xl font-extrabold text-foreground mb-3 tracking-tight">
                        {t('auth.welcome_back')}
                    </h2>
                    <p className="text-muted-foreground font-medium">
                        {t('auth.track_all')}
                    </p>
                </div>

                {/* Login Form */}
                <div className="card p-8 backdrop-blur-xl border-white/10 shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-muted-foreground mb-2 ml-1">
                                <span className="flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-primary" />
                                    {t('auth.email_address')}
                                </span>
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
                            <label htmlFor="password" className="block text-sm font-semibold text-muted-foreground mb-2 ml-1">
                                <span className="flex items-center gap-2">
                                    <Lock className="w-4 h-4 text-primary" />
                                    {t('auth.password')}
                                </span>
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
                                    Resend activation email
                                </button>
                            </div>
                        )}

                        <div className="flex justify-between items-center px-1">
                            <Link
                                to="/login?reset=true"
                                className="text-primary text-sm font-bold hover:brightness-125 transition-all flex items-center gap-2"
                            >
                                <KeyRound className="w-3.5 h-3.5" />
                                Forgot your password?
                            </Link>
                        </div>

                        {resendMessage && (
                            <div className="bg-green-500/10 border border-green-500/20 text-green-500 px-4 py-3 rounded-2xl text-sm flex items-center gap-2 font-medium">
                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                {resendMessage}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full flex items-center justify-center py-4 text-lg shadow-xl shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all"
                        >
                            {loading ? (
                                <>
                                    <Loader className="w-5 h-5 mr-2 animate-spin" />
                                    {t('auth.authenticating')}
                                </>
                            ) : (
                                <>
                                    <LogIn className="w-5 h-5 mr-2" />
                                    {t('auth.log_in')}
                                </>
                            )}
                        </button>
                    </form>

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
