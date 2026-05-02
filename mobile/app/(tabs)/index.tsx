import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, ScrollView, StyleSheet,
    ActivityIndicator, RefreshControl, TouchableOpacity,
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { subscriptionsAPI, analyticsAPI } from '../../src/services/api';
import StatsCard from '../../src/components/StatsCard';
import { COLORS } from '../../src/config';
import type { Subscription, MonthlyTotal } from '../../src/types';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

const getDaysUntil = (dateStr: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const next = new Date(dateStr);
    next.setHours(0, 0, 0, 0);
    return Math.ceil((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

const getUrgencyColor = (days: number): string => {
    if (days <= 1) return COLORS.red;
    if (days <= 3) return COLORS.orange;
    if (days <= 7) return COLORS.cyan;
    return COLORS.green;
};

export default function DashboardScreen() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [monthly, setMonthly] = useState<MonthlyTotal | null>(null);
    const [upcoming, setUpcoming] = useState<Subscription[]>([]);
    const [activeCount, setActiveCount] = useState(0);

    const fetchData = useCallback(async () => {
        try {
            const [subs, upcomingSubs, total] = await Promise.all([
                subscriptionsAPI.getAll(),
                subscriptionsAPI.getUpcoming(),
                analyticsAPI.getMonthlyTotal(),
            ]);
            setActiveCount(subs.filter(s => s.status === 'active').length);
            setUpcoming(upcomingSubs);
            setMonthly(total);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        }
    }, []);

    useEffect(() => {
        fetchData().finally(() => setLoading(false));
    }, [fetchData]);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    };

    const getGreeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Good morning';
        if (h < 18) return 'Good afternoon';
        return 'Good evening';
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator color={COLORS.primary} size="large" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.root}>
            <StatusBar style="light" />
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={COLORS.primary}
                        colors={[COLORS.primary]}
                    />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>
                            {getGreeting()}{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋
                        </Text>
                        <Text style={styles.subheading}>Here's your subscription overview</Text>
                    </View>
                </View>

                {/* Stats Row */}
                <View style={styles.statsRow}>
                    <StatsCard
                        label="Monthly"
                        value={`${monthly?.total?.toFixed(0) || '0'}`}
                        sub={user?.home_currency || 'USD'}
                        accent={COLORS.primary}
                    />
                    <View style={{ width: 10 }} />
                    <StatsCard
                        label="Active"
                        value={`${activeCount}`}
                        sub="subscriptions"
                        accent={COLORS.green}
                    />
                    <View style={{ width: 10 }} />
                    <StatsCard
                        label="Upcoming"
                        value={`${upcoming.length}`}
                        sub="this month"
                        accent={COLORS.orange}
                    />
                </View>

                {/* Upcoming Payments */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Upcoming Payments</Text>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>Next 30 days</Text>
                        </View>
                    </View>

                    {upcoming.length === 0 ? (
                        <View style={styles.emptyBox}>
                            <Text style={styles.emptyText}>No payments due in the next 30 days</Text>
                        </View>
                    ) : (
                        upcoming.map((sub) => {
                            const days = getDaysUntil(sub.next_billing_date);
                            const color = getUrgencyColor(days);
                            const daysLabel = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days}d`;
                            return (
                                <View key={sub.id} style={[styles.upcomingCard, { borderLeftColor: color }]}>
                                    <View style={[styles.logoSmall, { backgroundColor: sub.color }]}>
                                        <Text style={styles.logoSmallText}>{sub.logo}</Text>
                                    </View>
                                    <View style={styles.upcomingInfo}>
                                        <Text style={styles.upcomingName}>{sub.service_name}</Text>
                                        <Text style={styles.upcomingDate}>
                                            {new Date(sub.next_billing_date).toLocaleDateString()}
                                        </Text>
                                    </View>
                                    <View style={styles.upcomingRight}>
                                        <Text style={styles.upcomingCost}>{sub.cost} {sub.currency}</Text>
                                        <Text style={[styles.upcomingDays, { color }]}>{daysLabel}</Text>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.background },
    centered: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
    scroll: { flex: 1 },
    content: { padding: 20, paddingBottom: 40 },
    header: {
        marginBottom: 20,
    },
    greeting: {
        color: COLORS.text,
        fontSize: 22,
        fontWeight: '800',
    },
    subheading: {
        color: COLORS.muted,
        fontSize: 13,
        marginTop: 2,
    },
    statsRow: {
        flexDirection: 'row',
        marginBottom: 28,
    },
    section: {
        marginBottom: 28,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    sectionTitle: {
        color: COLORS.text,
        fontSize: 16,
        fontWeight: '700',
    },
    badge: {
        backgroundColor: COLORS.primary + '20',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderWidth: 1,
        borderColor: COLORS.primary + '30',
    },
    badgeText: {
        color: COLORS.primary,
        fontSize: 11,
        fontWeight: '600',
    },
    emptyBox: {
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        borderStyle: 'dashed',
    },
    emptyText: {
        color: COLORS.muted,
        fontSize: 13,
        textAlign: 'center',
    },
    upcomingCard: {
        backgroundColor: COLORS.card,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        borderLeftWidth: 3,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 10,
    },
    logoSmall: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoSmallText: { fontSize: 18 },
    upcomingInfo: { flex: 1 },
    upcomingName: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
    upcomingDate: { color: COLORS.muted, fontSize: 11, marginTop: 2 },
    upcomingRight: { alignItems: 'flex-end' },
    upcomingCost: { color: COLORS.text, fontSize: 14, fontWeight: '700' },
    upcomingDays: { fontSize: 11, fontWeight: '700', marginTop: 2 },
});
