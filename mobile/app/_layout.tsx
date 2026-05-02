import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { View, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { COLORS } from '../src/config';

function RootNav() {
    const { user, loading } = useAuth();

    useEffect(() => {
        if (loading) return;
        if (user) {
            router.replace('/(tabs)');
        } else {
            router.replace('/login');
        }
    }, [user, loading]);

    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator color={COLORS.primary} size="large" />
            </View>
        );
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="login" />
            <Stack.Screen name="(tabs)" />
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <AuthProvider>
                <StatusBar style="light" backgroundColor={COLORS.background} />
                <RootNav />
            </AuthProvider>
        </GestureHandlerRootView>
    );
}
