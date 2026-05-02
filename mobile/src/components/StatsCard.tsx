import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../config';

interface StatsCardProps {
    label: string;
    value: string;
    sub?: string;
    accent: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, sub, accent }) => {
    return (
        <View style={[styles.card, { borderTopColor: accent }]}>
            <View style={[styles.dot, { backgroundColor: accent }]} />
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
            {sub && <Text style={styles.sub}>{sub}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: 16,
        borderTopWidth: 3,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginBottom: 10,
    },
    label: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 4,
    },
    value: {
        color: COLORS.text,
        fontSize: 22,
        fontWeight: '800',
    },
    sub: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 2,
    },
});

export default StatsCard;
