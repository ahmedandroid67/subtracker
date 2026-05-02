import axios from 'axios';
import type {
    AuthResponse,
    LoginCredentials,
    RegisterData,
    User,
    Subscription,
    SubscriptionFormData,
    MonthlyTotal,
    CategoryBreakdown,
    Category,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Authentication
export const authAPI = {
    register: async (data: RegisterData): Promise<{ message: string }> => {
        const response = await api.post<{ message: string }>('/auth/register', data);
        return response.data;
    },

    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/login', credentials);
        return response.data;
    },

    verifyEmail: async (token: string): Promise<{ message: string }> => {
        const response = await api.get<{ message: string }>(`/auth/verify-email?token=${token}`);
        return response.data;
    },

    resendVerification: async (email: string): Promise<{ message: string }> => {
        const response = await api.post<{ message: string }>('/auth/resend-verification', { email });
        return response.data;
    },

    getCurrentUser: async (): Promise<User> => {
        const response = await api.get<User>('/auth/me');
        return response.data;
    },

    requestPasswordReset: async (email: string): Promise<{ message: string }> => {
        const response = await api.post<{ message: string }>('/auth/request-password-reset', { email });
        return response.data;
    },

    resetPassword: async (token: string, password: string): Promise<{ message: string }> => {
        const response = await api.post<{ message: string }>('/auth/reset-password', { token, password });
        return response.data;
    },

    updateProfile: async (data: { name?: string; home_currency?: string; default_view?: string; date_format?: string; email_renewal_enabled?: boolean; email_trial_enabled?: boolean; theme?: string; monthly_budget?: number | null }): Promise<AuthResponse> => {
        const response = await api.put<AuthResponse>('/auth/profile', data);
        return response.data;
    },

    changePassword: async (data: { current_password: string; new_password: string }): Promise<{ message: string }> => {
        const response = await api.put<{ message: string }>('/auth/change-password', data);
        return response.data;
    },
};

// Subscriptions
export const subscriptionsAPI = {
    getAll: async (): Promise<Subscription[]> => {
        const response = await api.get<Subscription[]>('/subscriptions');
        return response.data;
    },

    getById: async (id: string): Promise<Subscription> => {
        const response = await api.get<Subscription>(`/subscriptions/${id}`);
        return response.data;
    },

    create: async (data: SubscriptionFormData): Promise<Subscription> => {
        const response = await api.post<Subscription>('/subscriptions', data);
        return response.data;
    },

    update: async (id: string, data: Partial<SubscriptionFormData>): Promise<Subscription> => {
        const response = await api.put<Subscription>(`/subscriptions/${id}`, data);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/subscriptions/${id}`);
    },

    getUpcoming: async (): Promise<Subscription[]> => {
        const response = await api.get<Subscription[]>('/subscriptions/upcoming');
        return response.data;
    },

    getCancelled: async (): Promise<Subscription[]> => {
        const response = await api.get<Subscription[]>('/subscriptions/cancelled');
        return response.data;
    },

    markAsPaid: async (id: string): Promise<Subscription> => {
        const response = await api.post<{ subscription: Subscription }>(`/subscriptions/${id}/mark-paid`);
        return response.data.subscription;
    },

    snooze: async (id: string, days: number): Promise<Subscription> => {
        const response = await api.post<{ subscription: Subscription }>(`/subscriptions/${id}/snooze`, { days });
        return response.data.subscription;
    },

    restore: async (id: string): Promise<Subscription> => {
        const response = await api.post<{ subscription: Subscription }>(`/subscriptions/${id}/restore`);
        return response.data.subscription;
    },
};

// Analytics
export const analyticsAPI = {
    getMonthlyTotal: async (month?: number, year?: number): Promise<MonthlyTotal> => {
        const params = new URLSearchParams();
        if (month) params.append('month', month.toString());
        if (year) params.append('year', year.toString());

        const response = await api.get<MonthlyTotal>(`/analytics/monthly-total?${params}`);
        return response.data;
    },

    getByCategory: async (): Promise<CategoryBreakdown[]> => {
        const response = await api.get<CategoryBreakdown[]>('/analytics/by-category');
        return response.data;
    },
    getTrends: async (): Promise<{ month: string, year: number, spending: number }[]> => {
        const response = await api.get<{ month: string, year: number, spending: number }[]>('/analytics/trends');
        return response.data;
    },
};

// Categories
export const categoriesAPI = {
    getAll: async (): Promise<Category[]> => {
        const response = await api.get<Category[]>('/categories');
        return response.data;
    },
    create: async (data: { name: string, icon?: string, color?: string }): Promise<Category> => {
        const response = await api.post<Category>('/categories', data);
        return response.data;
    },
    update: async (id: string, data: Partial<Category>): Promise<Category> => {
        const response = await api.put<Category>(`/categories/${id}`, data);
        return response.data;
    },
    delete: async (id: string): Promise<void> => {
        await api.delete(`/categories/${id}`);
    },
};

// Admin
export const adminAPI = {
    getStatistics: async () => {
        const response = await api.get('/admin/statistics');
        return response.data;
    },
    getUsers: async () => {
        const response = await api.get('/admin/users');
        return response.data;
    },
    getCategories: async () => {
        const response = await api.get('/admin/categories');
        return response.data;
    },
    getUserGrowth: async () => {
        const response = await api.get('/admin/user-growth');
        return response.data;
    },
    getSubscriptionTrends: async () => {
        const response = await api.get('/admin/subscription-trends');
        return response.data;
    },
    getUserDetails: async (userId: string) => {
        const response = await api.get(`/admin/users/${userId}`);
        return response.data;
    },
    updateUser: async (userId: string, data: Partial<User>) => {
        const response = await api.put(`/admin/users/${userId}`, data);
        return response.data;
    },
    toggleBlockUser: async (userId: string) => {
        const response = await api.post(`/admin/users/${userId}/block`);
        return response.data;
    },
    deleteUser: async (userId: string) => {
        const response = await api.delete(`/admin/users/${userId}`);
        return response.data;
    },
    updateUserTier: async (userId: string, tier: string) => {
        const response = await api.put(`/admin/users/${userId}/tier`, { tier });
        return response.data;
    },
};

// Family Plan
export const familyAPI = {
    getMembers: async () => {
        const response = await api.get('/family/members');
        return response.data;
    },
    inviteMember: async (email: string) => {
        const response = await api.post('/family/invite', { email });
        return response.data;
    },
    getInviteDetail: async (token: string) => {
        const response = await api.get(`/family/invitation/${token}`);
        return response.data;
    },
    acceptInvite: async (token: string) => {
        const response = await api.post('/family/accept', { token });
        return response.data;
    },
    removeMember: async (memberId: string) => {
        const response = await api.delete(`/family/member/${memberId}`);
        return response.data;
    },
    cancelInvite: async (inviteId: string) => {
        const response = await api.delete(`/family/invite/${inviteId}`);
        return response.data;
    },
};

// SMS & Notifications
export const smsAPI = {
    sendVerification: async (phone_number: string): Promise<{ message: string }> => {
        const response = await api.post('/sms/send-verification', { phone_number });
        return response.data;
    },

    verifyCode: async (phone_number: string, code: string): Promise<AuthResponse> => {
        const response = await api.post('/sms/verify-code', { phone_number, code });
        return response.data;
    },

    updateSettings: async (data: { sms_enabled?: boolean; sms_reminder_days?: number }): Promise<AuthResponse> => {
        const response = await api.put('/sms/settings', data);
        return response.data;
    },

    sendTest: async (): Promise<{ message: string }> => {
        const response = await api.post('/sms/test');
        return response.data;
    },
};

// Export
export const exportAPI = {
    downloadSubscriptions: async (format: 'csv' | 'pdf', year: number) => {
        const response = await api.get(`/export/subscriptions?format=${format}&year=${year}`, {
            responseType: 'blob'
        });
        return response;
    },
};

export default api;
