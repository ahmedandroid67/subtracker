import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { CheckCircle, XCircle, Loader, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const VerifyEmail: React.FC = () => {
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const verifyToken = async () => {
            if (!token) {
                setStatus('error');
                setMessage('Verification token is missing.');
                return;
            }

            try {
                const response = await authAPI.verifyEmail(token);
                setStatus('success');
                setMessage(response.message);
            } catch (err: any) {
                setStatus('error');
                setMessage(err.response?.data?.error || 'Verification failed. The link may be invalid or expired.');
            }
        };

        verifyToken();
    }, [token]);

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden bg-background">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[120px]" />

            <div className="max-w-md w-full relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="text-center mb-10">
                    <img
                        src="/logo.png"
                        alt="SubTracker Logo"
                        className="h-20 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]"
                    />
                    <h2 className="text-4xl font-extrabold text-foreground mb-3 tracking-tight">Email Verification</h2>
                </div>

                <div className="card p-8 backdrop-blur-xl border-white/10 shadow-2xl text-center">
                    {status === 'loading' && (
                        <div className="space-y-6">
                            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                                <Loader className="w-10 h-10 text-primary animate-spin" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-foreground">Verifying your email...</h3>
                                <p className="text-muted-foreground">Please wait a moment while we validate your link.</p>
                            </div>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="space-y-6">
                            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle className="w-10 h-10 text-green-500" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-foreground">Success!</h3>
                                <p className="text-muted-foreground">{message}</p>
                            </div>
                            <Link
                                to="/login"
                                className="btn-primary w-full inline-block py-4 text-center mt-6 shadow-lg shadow-primary/20"
                            >
                                {t('auth.log_in')}
                            </Link>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="space-y-6">
                            <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
                                <XCircle className="w-10 h-10 text-destructive" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-foreground">Verification Failed</h3>
                                <p className="text-destructive font-medium">{message}</p>
                            </div>
                            <div className="space-y-4 pt-4">
                                <Link
                                    to="/login"
                                    className="btn-primary w-full inline-block py-4 text-center shadow-lg shadow-primary/20"
                                >
                                    {t('auth.back_to_login')}
                                </Link>
                                <p className="text-sm text-muted-foreground">
                                    Need a new link? Try logging in to resend the verification email.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-8 text-center">
                    <Link to="/login" className="text-muted-foreground hover:text-foreground text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                        {t('auth.back_to_login')}
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
