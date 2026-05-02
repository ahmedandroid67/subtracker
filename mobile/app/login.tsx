import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ScrollView, Alert, ActivityIndicator,
    KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { authAPI } from '../src/services/api';
import { useAuth } from '../src/context/AuthContext';
import { COLORS } from '../src/config';
import { StatusBar } from 'expo-status-bar';

export default function LoginScreen() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all fields.');
            return;
        }
        setLoading(true);
        try {
            const { access_token, user } = await authAPI.login({ email: email.trim(), password });
            await login(access_token, user);
            router.replace('/(tabs)');
        } catch (err: any) {
            const msg = err?.response?.data?.error || 'Login failed. Check your credentials.';
            Alert.alert('Login Failed', msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.root}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <StatusBar style="light" />
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoCircle}>
                        <Text style={styles.logoEmoji}>💳</Text>
                    </View>
                    <Text style={styles.appName}>SubTracker</Text>
                    <Text style={styles.tagline}>Manage all your subscriptions in one place</Text>
                </View>

                {/* Card */}
                <View style={styles.card}>
                    <Text style={styles.title}>Welcome back</Text>
                    <Text style={styles.subtitle}>Sign in to your account</Text>

                    <View style={styles.field}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="you@example.com"
                            placeholderTextColor={COLORS.muted}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                            value={email}
                            onChangeText={setEmail}
                        />
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="••••••••"
                            placeholderTextColor={COLORS.muted}
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.btn, loading && styles.btnDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={styles.btnText}>Sign In</Text>
                        }
                    </TouchableOpacity>

                    <Text style={styles.hint}>
                        Don't have an account?{' '}
                        <Text style={styles.hintLink}>Sign up on the web app</Text>
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scroll: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingBottom: 40,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 36,
        marginTop: 60,
    },
    logoCircle: {
        width: 72,
        height: 72,
        borderRadius: 22,
        backgroundColor: COLORS.primary + '22',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
        borderWidth: 1,
        borderColor: COLORS.primary + '40',
    },
    logoEmoji: {
        fontSize: 36,
    },
    appName: {
        color: COLORS.text,
        fontSize: 28,
        fontWeight: '800',
        marginBottom: 6,
    },
    tagline: {
        color: COLORS.muted,
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
    },
    title: {
        color: COLORS.text,
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 4,
    },
    subtitle: {
        color: COLORS.muted,
        fontSize: 14,
        marginBottom: 24,
    },
    field: {
        marginBottom: 16,
    },
    label: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        marginBottom: 8,
    },
    input: {
        backgroundColor: COLORS.background,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        color: COLORS.text,
        fontSize: 15,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    btn: {
        backgroundColor: COLORS.primary,
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 16,
    },
    btnDisabled: {
        opacity: 0.6,
    },
    btnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    hint: {
        color: COLORS.muted,
        fontSize: 13,
        textAlign: 'center',
    },
    hintLink: {
        color: COLORS.primary,
        fontWeight: '600',
    },
});
