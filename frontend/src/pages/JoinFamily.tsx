import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { familyAPI, authAPI } from '../services/api';
import { Users, CheckCircle, AlertCircle, Loader, ArrowRight } from 'lucide-react';

const JoinFamily: React.FC = () => {
    const [searchParams] = useSearchParams();
    const urlToken = searchParams.get('token');
    const [token, setToken] = useState<string | null>(urlToken || localStorage.getItem('family_invite_token'));
    const { t } = useTranslation();
    const { user, isAuthenticated, updateUser } = useAuth();
    const navigate = useNavigate();

    // If token in URL, update state and storage
    useEffect(() => {
        if (urlToken) {
            setToken(urlToken);
            localStorage.setItem('family_invite_token', urlToken);
        }
    }, [urlToken]);

    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [error, setError] = useState('');

    const [inviterName, setInviterName] = useState('');

    useEffect(() => {
        if (token) {
            // Verify token and get details
            const verifyToken = async () => {
                try {
                    const detail = await familyAPI.getInviteDetail(token);
                    setInviterName(detail.owner_name);

                    // AUTO-ACCEPT if already logged in
                    if (isAuthenticated && !loading && status === 'idle') {
                        handleAccept();
                    }
                } catch (err: any) {
                    setStatus('error');
                    setError(err.response?.data?.error || 'Invalid invitation');
                }
            };
            verifyToken();
        }
    }, [token, isAuthenticated]);

    const handleAccept = async () => {
        if (!token) return;

        setLoading(true);
        setError('');
        try {
            await familyAPI.acceptInvite(token);

            // Refresh user data to update tier/family status
            const updatedUser = await authAPI.getCurrentUser();
            updateUser(updatedUser);

            setStatus('success');
            localStorage.removeItem('family_invite_token');
        } catch (error: any) {
            setStatus('error');
            setError(error.response?.data?.error || 'Failed to join family plan');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
                <div className="card p-8 max-w-md w-full text-center">
                    <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                    <h1 className="text-xl font-bold mb-2">{t('family.missing_token_title') || 'Missing Token'}</h1>
                    <p className="text-muted-foreground mb-6">{t('family.missing_token_desc') || 'This link is invalid or has expired.'}</p>
                    <button onClick={() => navigate('/dashboard')} className="btn-primary w-full py-3">
                        {t('common.dashboard')}
                    </button>
                </div>
            </div>
        );
    }

    if (status === 'success') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
                <div className="card p-8 max-w-md w-full text-center border-t-4 border-t-green-500">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold mb-2">{t('family.welcome_family')}</h1>
                    <p className="text-muted-foreground mb-8">
                        {t('family.success_joined')}
                    </p>
                    <button onClick={() => navigate('/dashboard')} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                        {t('family.get_started')} <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
            <div className="card p-8 max-w-md w-full text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Users className="w-10 h-10 text-primary" />
                </div>

                <h1 className="text-2xl font-bold mb-2">{t('family.join_title')}</h1>
                <p className="text-muted-foreground mb-8 text-lg">
                    {inviterName ? (
                        <>
                            <strong>{inviterName}</strong> {t('family.invited_you_desc') || "has invited you to join their family plan on SubTracker."}
                        </>
                    ) : (
                        t('family.join_desc')
                    )}
                    <br />
                    <span className="text-sm mt-2 block">
                        {t('family.unlock_pro_desc') || "Accept to unlock PRO features on your account."}
                    </span>
                </p>

                {status === 'error' && (
                    <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl mb-6 flex items-center gap-3 text-red-600 dark:text-red-400 text-sm">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <p className="text-left font-medium">{error}</p>
                    </div>
                )}

                {isAuthenticated ? (
                    <div className="space-y-4">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-white/10 mb-4">
                            <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-1">{t('auth.logged_in_as') || 'Logged in as'}</p>
                            <p className="font-bold text-foreground">{user?.email}</p>
                        </div>
                        <button
                            onClick={handleAccept}
                            disabled={loading}
                            className="btn-primary w-full py-3 flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader className="w-5 h-5 animate-spin" /> : t('family.accept_invite')}
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/20 rounded-xl mb-2">
                            <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                                {t('family.new_user_hint') || "New to SubTracker? Create an account first to accept this invitation."}
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/register?redirect=/join-family')}
                            className="btn-primary w-full py-4 text-lg"
                        >
                            {t('family.create_account')}
                        </button>
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200 dark:border-white/10"></span></div>
                            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">{t('common.or') || "Or"}</span></div>
                        </div>
                        <button
                            onClick={() => navigate('/login?redirect=/join-family')}
                            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-foreground w-full py-3 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                        >
                            {t('family.login_to_accept')}
                        </button>
                    </div>
                )}

                <p className="text-[10px] text-slate-400 mt-6 uppercase font-bold tracking-tighter">
                    SubTracker Family Sharing
                </p>
            </div>
        </div>
    );
};

export default JoinFamily;
