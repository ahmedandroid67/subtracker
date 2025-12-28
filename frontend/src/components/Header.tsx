import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { Plus, LogOut, User, Moon, Sun, Settings } from 'lucide-react';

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
                backgroundColor: isDarkMode ? 'hsl(260deg 45% 11% / 80%)' : 'white'
            }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <div
                        className="flex items-center space-x-3 cursor-pointer"
                        onClick={() => navigate('/')}
                    >
                        <img src="/src/assets/logo.png" alt="SubTracker Logo" className="h-10 w-auto" />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-4">
                        {/* Add Button */}
                        <div className="flex items-center space-x-2 sm:space-x-4">
                            {/* Dark Mode Toggle */}
                            <button
                                onClick={toggleTheme}
                                className="p-2 sm:p-2.5 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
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
                                onClick={() => window.location.href = '/settings'}
                                className="p-2 sm:p-2.5 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                                title="Settings"
                            >
                                <Settings className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                            </button>

                            {/* Add New Button */}
                            <button
                                onClick={onAddClick}
                                className="flex items-center px-3 py-2 sm:px-4 sm:py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 transition-all shadow-md font-medium text-sm sm:text-base"
                            >
                                <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                                <span className="hidden sm:inline">Add New</span>
                                <span className="sm:hidden">Add</span>
                            </button>
                        </div>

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
