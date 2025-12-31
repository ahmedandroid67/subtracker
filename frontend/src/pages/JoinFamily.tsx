import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { familyAPI } from '../services/api';
import { Users, CheckCircle, AlertCircle, Loader, ArrowRight } from 'lucide-react';

const JoinFamily: React.FC = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [error, setError] = useState('');

    useEffect(() => {
        if (token) {
            localStorage.setItem('family_invite_token', token);
        }
    }, [token]);

    const handleAccept = async () => {
        if (!token) return;

        setLoading(true);
        setError('');
        try {
            await familyAPI.acceptInvite(token);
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
                    <h1 className="text-xl font-bold mb-2">Missing Token</h1>
                    <p className="text-muted-foreground mb-6">This link is invalid or has expired.</p>
                    <button onClick={() => navigate('/dashboard')} className="btn-primary w-full py-3">
                        Go to Dashboard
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
                    <h1 className="text-2xl font-bold mb-2">Welcome to the Family!</h1>
                    <p className="text-muted-foreground mb-8">
                        You have successfully joined the family plan. You now have access to all PRO features!
                    </p>
                    <button onClick={() => navigate('/dashboard')} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                        Get Started <ArrowRight className="w-4 h-4" />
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

                <h1 className="text-2xl font-bold mb-2">Family Plan Invitation</h1>
                <p className="text-muted-foreground mb-8">
                    You've been invited to join a family plan on SubTracker.
                    Accept to unlock PRO features on your account.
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
                            <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-1">Logged in as</p>
                            <p className="font-bold text-foreground">{user?.email}</p>
                        </div>
                        <button
                            onClick={handleAccept}
                            disabled={loading}
                            className="btn-primary w-full py-3 flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Accept Invitation'}
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3">
                        <button
                            onClick={() => navigate('/login?redirect=/join-family')}
                            className="btn-primary w-full py-3"
                        >
                            Log in to Accept
                        </button>
                        <button
                            onClick={() => navigate('/register?redirect=/join-family')}
                            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-foreground w-full py-3 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                        >
                            Create Account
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
