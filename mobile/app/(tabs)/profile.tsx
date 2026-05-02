import React from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView,
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { router } from 'expo-router';
import { COLORS } from '../../src/config';
import { SafeAreaView } from 'react-native-safe-area-context';

interface RowProps {
    label: string;
    value: string;
}

const InfoRow: React.FC<RowProps> = ({ label, value }) => (
    <View style={styles.row}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
    </View>
);

export default function ProfileScreen() {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Sign Out',
                style: 'destructive',
                onPress: async () => {
                    await logout();
                    router.replace('/login');
                },
            },
        ]);
    };

    const initials = user?.name
        ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : user?.email?.[0]?.toUpperCase() || '?';

    const tierLabel: Record<string, string> = {
        BASIC: 'Basic (Free)',
        PRO: 'Pro',
        FAMILY: 'Family',
    };

    return (
        <SafeAreaView style={styles.root}>
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.pageTitle}>Profile</Text>

                {/* Avatar */}
                <View style={styles.avatarWrap}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                    <Text style={styles.name}>{user?.name || 'User'}</Text>
                    <Text style={styles.email}>{user?.email}</Text>
                    <View style={styles.tierBadge}>
                        <Text style={styles.tierText}>
                            {tierLabel[user?.effective_tier || 'BASIC']}
                        </Text>
                    </View>
                </View>

                {/* Info Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Account Details</Text>
                    <InfoRow label="Email" value={user?.email || '—'} />
                    <InfoRow label="Currency" value={user?.home_currency || 'USD'} />
                    <InfoRow label="Plan" value={tierLabel[user?.effective_tier || 'BASIC']} />
                    <InfoRow
                        label="Member since"
                        value={user?.created_at
                            ? new Date(user.created_at).toLocaleDateString()
                            : '—'}
                    />
                </View>

                {/* Note */}
                <View style={styles.noteBox}>
                    <Text style={styles.noteText}>
                        To add or edit subscriptions, manage your plan, or change settings — visit the SubTracker web app.
                    </Text>
                </View>

                {/* Logout */}
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
                    <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: 20, paddingBottom: 60 },
    pageTitle: {
        color: COLORS.text,
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 28,
        marginTop: 6,
    },
    avatarWrap: {
        alignItems: 'center',
        marginBottom: 28,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 24,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    avatarText: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '800',
    },
    name: {
        color: COLORS.text,
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 4,
    },
    email: {
        color: COLORS.muted,
        fontSize: 13,
        marginBottom: 10,
    },
    tierBadge: {
        backgroundColor: COLORS.primary + '20',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: COLORS.primary + '40',
    },
    tierText: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: '700',
    },
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        padding: 20,
        marginBottom: 16,
    },
    cardTitle: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.cardBorder,
    },
    rowLabel: {
        color: COLORS.muted,
        fontSize: 14,
    },
    rowValue: {
        color: COLORS.text,
        fontSize: 14,
        fontWeight: '600',
    },
    noteBox: {
        backgroundColor: COLORS.primary + '10',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: COLORS.primary + '25',
        padding: 14,
        marginBottom: 24,
    },
    noteText: {
        color: COLORS.muted,
        fontSize: 13,
        lineHeight: 19,
    },
    logoutBtn: {
        backgroundColor: 'rgba(239,68,68,0.1)',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(239,68,68,0.25)',
        paddingVertical: 14,
        alignItems: 'center',
    },
    logoutText: {
        color: COLORS.red,
        fontSize: 16,
        fontWeight: '700',
    },
});
