import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { Plus, LogOut, User, Moon, Sun } from 'lucide-react';

interface HeaderProps {
    onAddClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAddClick }) => {
    const { user, logout } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header
            className="shadow-sm sticky top-0 z-50 backdrop-blur-sm transition-colors"
            style={{
                backgroundColor: isDarkMode ? 'hsl(222deg 47% 8% / 60%)' : 'white'
            }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <div className="flex items-center space-x-3">
                        <div className="bg-gradient-primary p-2 rounded-lg">
                            <span className="text-2xl">📊</span>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">SubTracker</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Subscription Management</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-4">
                        {/* Add Button */}
                        <button
                            onClick={onAddClick}
                            className="btn-primary flex items-center"
                        >
                            <Plus className="w-5 h-5 mr-2" />
                            Add Subscription
                        </button>

                        {/* Dark Mode Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            {isDarkMode ? (
                                <Sun className="w-5 h-5 text-yellow-500" />
                            ) : (
                                <Moon className="w-5 h-5 text-gray-700" />
                            )}
                        </button>

                        {/* User Menu */}
                        <div className="flex items-center space-x-3 border-l dark:border-gray-600 pl-4">
                            <div className="text-right">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
                            </div>
                            <div className="bg-primary-100 dark:bg-primary-900 p-2 rounded-full">
                                <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                            </div>
                            <button
                                onClick={handleLogout}
                                className="text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-500 transition-colors"
                                title="Logout"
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
