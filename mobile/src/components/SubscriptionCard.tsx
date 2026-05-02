import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../config';
import type { Subscription } from '../types';

interface SubscriptionCardProps {
    subscription: Subscription;
    onDelete: (id: string) => void;
}

const getDaysUntil = (dateStr: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const next = new Date(dateStr);
    next.setHours(0, 0, 0, 0);
    return Math.ceil((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

const getDaysLabel = (days: number): string => {
    if (days <= 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days}d`;
};

const getUrgencyColor = (days: number): string => {
    if (days <= 1) return COLORS.red;
    if (days <= 3) return COLORS.orange;
    if (days <= 7) return COLORS.cyan;
    return COLORS.green;
};

const SubscriptionCard: React.FC<SubscriptionCardProps> = ({ subscription: sub, onDelete }) => {
    const days = getDaysUntil(sub.next_billing_date);
    const urgencyColor = getUrgencyColor(days);

    return (
        <View style={[styles.card, { borderLeftColor: sub.color || COLORS.primary }]}>
            {/* Logo + Name */}
            <View style={styles.row}>
                <View style={[styles.logo, { backgroundColor: sub.color || COLORS.primary }]}>
                    <Text style={styles.logoText}>{sub.logo}</Text>
                </View>
                <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={1}>{sub.service_name}</Text>
                    <View style={styles.badges}>
                        {sub.category ? (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{sub.category}</Text>
                            </View>
                        ) : null}
                        {sub.is_trial ? (
                            <View style={[styles.badge, styles.trialBadge]}>
                                <Text style={[styles.badgeText, styles.trialText]}>TRIAL</Text>
                            </View>
                        ) : null}
                    </View>
                </View>
                {/* Price */}
                <View style={styles.priceBlock}>
                    <Text style={styles.price}>{sub.cost}</Text>
                    <Text style={styles.currency}>{sub.currency}</Text>
                </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <View style={styles.footerLeft}>
                    <Text style={styles.cycle}>{sub.billing_cycle}</Text>
                    <Text style={styles.dot}>·</Text>
                    <Text style={[styles.daysLabel, { color: urgencyColor }]}>
                        {getDaysLabel(days)}
                    </Text>
                </View>
                <TouchableOpacity
                    onPress={() => onDelete(sub.id)}
                    style={styles.deleteBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    <Text style={styles.deleteText}>Remove</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        borderLeftWidth: 3,
        padding: 14,
        marginBottom: 10,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    logo: {
        width: 42,
        height: 42,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoText: {
        fontSize: 22,
    },
    info: {
        flex: 1,
    },
    name: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: '700',
    },
    badges: {
        flexDirection: 'row',
        gap: 6,
        marginTop: 4,
    },
    badge: {
        backgroundColor: 'rgba(139,92,246,0.12)',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    badgeText: {
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    trialBadge: {
        backgroundColor: 'rgba(245,158,11,0.12)',
    },
    trialText: {
        color: COLORS.orange,
    },
    priceBlock: {
        alignItems: 'flex-end',
    },
    price: {
        color: COLORS.text,
        fontSize: 18,
        fontWeight: '800',
    },
    currency: {
        color: COLORS.muted,
        fontSize: 11,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: COLORS.cardBorder,
    },
    footerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    cycle: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: '500',
    },
    dot: {
        color: COLORS.muted,
        fontSize: 12,
    },
    daysLabel: {
        fontSize: 12,
        fontWeight: '700',
    },
    deleteBtn: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        backgroundColor: 'rgba(239,68,68,0.1)',
    },
    deleteText: {
        color: COLORS.red,
        fontSize: 12,
        fontWeight: '600',
    },
});

export default SubscriptionCard;
