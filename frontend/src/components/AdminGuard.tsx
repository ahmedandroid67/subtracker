import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from 'lucide-react';

interface AdminGuardProps {
    children: React.ReactNode;
}

const AdminGuard: React.FC<AdminGuardProps> = ({ children }) => {
    const { user, loading, isAuthenticated } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
                <Loader className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated || !user?.is_admin) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
};

export default AdminGuard;
