import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, FlatList, StyleSheet,
    ActivityIndicator, Alert, TextInput, RefreshControl,
} from 'react-native';
import { subscriptionsAPI } from '../../src/services/api';
import SubscriptionCard from '../../src/components/SubscriptionCard';
import { COLORS } from '../../src/config';
import type { Subscription } from '../../src/types';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SubscriptionsScreen() {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');

    const fetchData = useCallback(async () => {
        try {
            const data = await subscriptionsAPI.getAll();
            setSubscriptions(data);
        } catch (err) {
            console.error('Error loading subscriptions:', err);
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

    const handleDelete = (id: string) => {
        Alert.alert(
            'Remove Subscription',
            'Are you sure you want to remove this subscription?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await subscriptionsAPI.delete(id);
                            setSubscriptions(prev => prev.filter(s => s.id !== id));
                        } catch {
                            Alert.alert('Error', 'Failed to remove subscription.');
                        }
                    },
                },
            ]
        );
    };

    const filtered = subscriptions.filter(s =>
        s.service_name.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator color={COLORS.primary} size="large" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.root}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>Subscriptions</Text>
                    <Text style={styles.subtitle}>{subscriptions.length} services tracked</Text>
                </View>
            </View>

            {/* Search */}
            <View style={styles.searchWrap}>
                <TextInput
                    style={styles.search}
                    placeholder="Search subscriptions..."
                    placeholderTextColor={COLORS.muted}
                    value={search}
                    onChangeText={setSearch}
                    autoCorrect={false}
                />
            </View>

            {/* List */}
            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <SubscriptionCard
                        subscription={item}
                        onDelete={handleDelete}
                    />
                )}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={COLORS.primary}
                        colors={[COLORS.primary]}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Text style={styles.emptyEmoji}>📭</Text>
                        <Text style={styles.emptyTitle}>No subscriptions found</Text>
                        <Text style={styles.emptyText}>Add subscriptions from the web app</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.background },
    centered: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
    header: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    title: { color: COLORS.text, fontSize: 22, fontWeight: '800' },
    subtitle: { color: COLORS.muted, fontSize: 13, marginTop: 2 },
    searchWrap: {
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    search: {
        backgroundColor: COLORS.card,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        color: COLORS.text,
        fontSize: 14,
        paddingHorizontal: 14,
        paddingVertical: 11,
    },
    list: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    empty: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyEmoji: { fontSize: 48, marginBottom: 14 },
    emptyTitle: { color: COLORS.text, fontSize: 17, fontWeight: '700', marginBottom: 6 },
    emptyText: { color: COLORS.muted, fontSize: 13, textAlign: 'center' },
});
