export interface User {
    id: string;
    email: string;
    name?: string;
    home_currency?: string;
    is_admin?: boolean;
    is_blocked?: boolean;
    phone_number?: string;
    phone_verified?: boolean;
    sms_enabled?: boolean;
    sms_reminder_days?: number;
    email_renewal_enabled?: boolean;
    email_trial_enabled?: boolean;
    theme?: 'dark' | 'light';
    monthly_budget?: number | null;
    default_view?: 'Grid' | 'List';
    date_format?: string;
    tier?: 'BASIC' | 'PRO' | 'FAMILY';
    trial_ends_at?: string | null;
    is_trial_active?: boolean;
    effective_tier?: 'BASIC' | 'PRO' | 'FAMILY';
    created_at: string;
}

export interface Category {
    id: string;
    user_id: string;
    name: string;
    icon: string;
    color: string;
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
    billing_cycle_value: number;
    start_date: string;
    next_billing_date: string;
    trial_end_date: string | null;
    last_payment_date: string | null;
    reminder_days: number;
    notification_enabled: boolean;
    is_trial: boolean;
    is_shared: boolean;
    shared_with_count: number | null;
    my_share_percentage: number;
    worth_it_rating: number | null;
    status: 'active' | 'cancelled';
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface AuthResponse {
    access_token: string;
    user: User;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    name: string;
    home_currency: string;
}

export interface SubscriptionFormData {
    service_name: string;
    logo: string;
    color: string;
    category: string;
    cost: number;
    currency: string;
    billing_cycle: string;
    next_billing_date: string;
    is_trial: boolean;
    reminder_days: number;
    notes?: string;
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
