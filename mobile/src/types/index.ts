export interface User {
    id: string;
    email: string;
    name?: string;
    home_currency?: string;
    is_admin?: boolean;
    tier?: 'BASIC' | 'PRO' | 'FAMILY';
    trial_ends_at?: string | null;
    is_trial_active?: boolean;
    effective_tier?: 'BASIC' | 'PRO' | 'FAMILY';
    created_at: string;
}

export interface Subscription {
    id: string;
    user_id: string;
    service_name: string;
    logo: string;
    color: string;
    category: string;
    cost: number;
    currency: string;
    billing_cycle: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Yearly' | 'One-time';
    next_billing_date: string;
    is_trial: boolean;
    status: 'active' | 'cancelled';
    notes: string | null;
}

export interface MonthlyTotal {
    month: number;
    year: number;
    total: number;
    currency: string;
    subscription_count: number;
}

export interface CategoryBreakdown {
    category: string;
    total: number;
    count: number;
    currency: string;
}

export interface AuthResponse {
    access_token: string;
    user: User;
}

export interface LoginCredentials {
    email: string;
    password: string;
}
