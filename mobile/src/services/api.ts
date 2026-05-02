import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../config';
import type {
    AuthResponse,
    LoginCredentials,
    User,
    Subscription,
    MonthlyTotal,
    CategoryBreakdown,
} from '../types';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000,
});

api.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            await SecureStore.deleteItemAsync('token');
            await SecureStore.deleteItemAsync('user');
        }
        return Promise.reject(error);
    }
);

export const authAPI = {
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/login', credentials);
        return response.data;
    },

    getCurrentUser: async (): Promise<User> => {
        const response = await api.get<User>('/auth/me');
        return response.data;
    },
};

export const subscriptionsAPI = {
    getAll: async (): Promise<Subscription[]> => {
        const response = await api.get<Subscription[]>('/subscriptions');
        return response.data;
    },

    getUpcoming: async (): Promise<Subscription[]> => {
        const response = await api.get<Subscription[]>('/subscriptions/upcoming');
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/subscriptions/${id}`);
    },
};

export const analyticsAPI = {
    getMonthlyTotal: async (): Promise<MonthlyTotal> => {
        const response = await api.get<MonthlyTotal>('/analytics/monthly-total');
        return response.data;
    },

    getByCategory: async (): Promise<CategoryBreakdown[]> => {
        const response = await api.get<CategoryBreakdown[]>('/analytics/by-category');
        return response.data;
    },
};

export default api;
