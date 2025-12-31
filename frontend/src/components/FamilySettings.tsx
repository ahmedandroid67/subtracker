import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Mail, X, Loader, Shield, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { familyAPI } from '../services/api';

interface FamilyMember {
    id: string;
    email: string;
    name: string | null;
}

interface FamilyInvite {
    id: string;
    email: string;
    status: string;
    created_at: string;
}

const FamilySettings: React.FC = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [members, setMembers] = useState<FamilyMember[]>([]);
    const [invites, setInvites] = useState<FamilyInvite[]>([]);
    const [stats, setStats] = useState({ used: 0, total: 4 });
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const fetchData = async () => {
        try {
            const data = await familyAPI.getMembers();
            setMembers(data.members);
            setInvites(data.invites);
            setStats({ used: data.slots_used, total: data.slots_total });
        } catch (error) {
            console.error('Error fetching family data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?.tier === 'FAMILY') {
            fetchData();
        } else {
            setLoading(false);
        }
    }, [user]);

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inviteEmail) return;

        setActionLoading(true);
        setMessage(null);
        try {
            await familyAPI.inviteMember(inviteEmail);
            setMessage({ type: 'success', text: `Invitation sent to ${inviteEmail}` });
            setInviteEmail('');
            fetchData();
        } catch (error: any) {
            setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to send invitation' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleRemoveMember = async (memberId: string) => {
        if (!window.confirm('Are you sure you want to remove this family member?')) return;

        setActionLoading(true);
        try {
            await familyAPI.removeMember(memberId);
            fetchData();
        } catch (error) {
            alert('Failed to remove member');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancelInvite = async (inviteId: string) => {
        setActionLoading(true);
        try {
            await familyAPI.cancelInvite(inviteId);
            fetchData();
        } catch (error) {
            alert('Failed to cancel invitation');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    if (user?.tier !== 'FAMILY') {
        return (
            <div className="card p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Users className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Unlock Family Sharing</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    The Family Plan allows you to share your PRO features with up to 4 family members.
                    Everyone gets their own private account but you only pay once!
                </p>
                <button
                    onClick={() => window.location.href = '/pricing'}
                    className="btn-primary px-8 py-3"
                >
                    Upgrade to FAMILY Plan
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header & Stats */}
            <div className="card p-6 border-l-4 border-l-primary">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Shield className="w-8 h-8 text-primary" />
                        <div>
                            <h3 className="text-lg font-bold text-foreground">Family Management</h3>
                            <p className="text-sm text-muted-foreground">Manage your 4 family slots</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-black text-primary">{stats.used} / {stats.total}</div>
                        <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Slots Used</div>
                    </div>
                </div>
            </div>

            {/* Invite Form */}
            <div className="card p-6">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                    <UserPlus className="w-4 h-4" /> Invite Member
                </h4>

                {message && (
                    <div className={`p-4 rounded-xl mb-4 flex items-center gap-3 ${message.type === 'success'
                        ? 'bg-green-500/10 border border-green-500/20 text-green-600'
                        : 'bg-red-500/10 border border-red-500/20 text-red-600'
                        }`}>
                        {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                        <p className="text-sm font-medium">{message.text}</p>
                    </div>
                )}

                <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="email"
                            placeholder="family-member@email.com"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            className="input-field pl-10 w-full"
                            disabled={actionLoading || stats.used >= stats.total}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={actionLoading || !inviteEmail || stats.used >= stats.total}
                        className="btn-primary whitespace-nowrap px-6 py-2.5 disabled:opacity-50"
                    >
                        {actionLoading ? <Loader className="w-5 h-5 animate-spin" /> : 'Send Invite'}
                    </button>
                </form>
                {stats.used >= stats.total && (
                    <p className="text-xs text-amber-600 mt-2 font-medium">
                        All slots are full. Remove a member or invite to add someone new.
                    </p>
                )}
            </div>

            {/* Members List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Active Members */}
                <div className="card overflow-hidden">
                    <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-white/10">
                        <h4 className="text-sm font-bold text-foreground">Active Members</h4>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-white/5">
                        {members.length === 0 ? (
                            <div className="p-8 text-center text-sm text-slate-500 italic">
                                No active family members yet.
                            </div>
                        ) : (
                            members.map(member => (
                                <div key={member.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                                            {(member.name || member.email).charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-foreground">{member.name || 'Anonymous'}</div>
                                            <div className="text-xs text-slate-500">{member.email}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleRemoveMember(member.id)}
                                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                        title="Remove Member"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Pending Invites */}
                <div className="card overflow-hidden">
                    <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-white/10">
                        <h4 className="text-sm font-bold text-foreground">Pending Invites</h4>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-white/5">
                        {invites.length === 0 ? (
                            <div className="p-8 text-center text-sm text-slate-500 italic">
                                No pending invitations.
                            </div>
                        ) : (
                            invites.map(invite => (
                                <div key={invite.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-sm">
                                            <Mail className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-foreground">{invite.email}</div>
                                            <div className="text-xs text-slate-500">Sent on {new Date(invite.created_at).toLocaleDateString()}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleCancelInvite(invite.id)}
                                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                        title="Cancel Invite"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FamilySettings;
