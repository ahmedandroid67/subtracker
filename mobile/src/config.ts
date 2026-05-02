import Constants from 'expo-constants';

const extra = (Constants.expoConfig?.extra || {}) as { apiUrl?: string };

export const API_URL = extra.apiUrl || 'https://YOUR-REPLIT-BACKEND-URL/api';

export const COLORS = {
    primary: '#8b5cf6',
    primaryDark: '#1a0f2e',
    background: '#0d0616',
    card: '#1e1030',
    cardBorder: '#2d1f4a',
    text: '#f1f0f5',
    muted: '#7c6fa0',
    green: '#10b981',
    red: '#ef4444',
    orange: '#f59e0b',
    cyan: '#06b6d4',
};
