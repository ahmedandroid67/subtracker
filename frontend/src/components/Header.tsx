import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { Plus, LogOut, User, Moon, Sun, Settings, Shield } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { useTranslation } from 'react-i18next';

interface HeaderProps {
    onAddClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAddClick }) => {
    const { user, logout } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header
            className="shadow-sm sticky top-0 z-50 backdrop-blur-sm transition-colors border-b border-border/10"
            style={{
                backgroundColor: isDarkMode ? 'hsl(260deg 45% 11% / 80%)' : 'white'
            }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <div
                        className="flex items-center space-x-3 cursor-pointer group"
                        onClick={() => navigate('/')}
                    >
                        <img src="/logo.png" alt="SubTracker Logo" className="h-10 sm:h-14 w-auto group-hover:scale-105 transition-transform" />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-4">
                        {/* Add Button */}
                        <div className="flex items-center space-x-2 sm:space-x-4">
                            <LanguageSwitcher />

                            {/* Dark Mode Toggle */}
                            <button
                                onClick={toggleTheme}
                                className="p-2 sm:p-2.5 rounded-2xl bg-secondary/10 hover:bg-secondary/20 transition-all border border-border/50"
                                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                            >
                                {isDarkMode ? (
                                    <Sun className="w-5 h-5 text-yellow-400" />
                                ) : (
                                    <Moon className="w-5 h-5 text-gray-700" />
                                )}
                            </button>

                            {/* Settings Button */}
                            <button
                                onClick={() => navigate('/settings')}
                                className="p-2 sm:p-2.5 rounded-2xl bg-secondary/10 hover:bg-secondary/20 transition-all border border-border/50"
                                title="Settings"
                            >
                                <Settings className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                            </button>

                            {/* Admin Dashboard Button */}
                            {user?.is_admin && (
                                <button
                                    onClick={() => navigate('/admin/dashboard')}
                                    className="p-2 sm:p-2.5 rounded-2xl bg-primary/10 hover:bg-primary/20 transition-all border border-primary/20"
                                    title="Admin Dashboard"
                                >
                                    <Shield className="w-5 h-5 text-primary" />
                                </button>
                            )}

                            {/* Add New Button */}
                            <button
                                onClick={onAddClick}
                                className="flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-2xl hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/20 font-bold"
                            >
                                <Plus className="w-5 h-5 mr-2" />
                                <span className="hidden sm:inline">{t('common.add_new')}</span>
                                <span className="sm:hidden">{t('common.add_new')}</span>
                            </button>
                        </div>

                        {/* User Menu */}
                        <div className="flex items-center space-x-3 border-l border-border/20 pl-4">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-foreground">{user?.name}</p>
                                <p className="text-xs text-muted-foreground">{user?.email}</p>
                            </div>
                            <div className="bg-primary/10 p-2 rounded-2xl">
                                <User className="w-5 h-5 text-primary" />
                            </div>
                            <button
                                onClick={handleLogout}
                                className="p-2 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 rounded-xl transition-all"
                                title={t('auth.logout')}
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
