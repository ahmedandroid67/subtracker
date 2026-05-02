import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { Plus, LogOut, Moon, Sun, Settings, Shield } from 'lucide-react';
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

    const initials = user?.name
        ? user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
        : user?.email?.[0]?.toUpperCase() ?? '?';

    return (
        <header className="sticky top-0 z-50 border-b transition-colors duration-300"
            style={{
                backgroundColor: isDarkMode ? 'hsl(260 45% 11% / 0.85)' : 'rgba(255,255,255,0.9)',
                borderColor: isDarkMode ? 'hsl(260 30% 28% / 0.5)' : 'hsl(250 25% 88% / 0.8)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
            }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

                {/* Logo */}
                <button onClick={() => navigate('/')}
                    className="flex items-center gap-2.5 shrink-0 group">
                    <img src="/logo.png" alt="SubTracker" className="h-8 w-auto group-hover:scale-105 transition-transform duration-200" />
                    <span className="hidden sm:block text-lg font-extrabold text-foreground tracking-tight">SubTracker</span>
                </button>

                {/* Right side controls */}
                <div className="flex items-center gap-2">
                    <LanguageSwitcher />

                    {/* Theme toggle */}
                    <button onClick={toggleTheme}
                        className="p-2 rounded-xl hover:bg-secondary/60 transition-colors border border-border/50"
                        title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                        {isDarkMode
                            ? <Sun className="w-4.5 h-4.5 text-yellow-400" style={{ width: '1.1rem', height: '1.1rem' }} />
                            : <Moon className="w-4.5 h-4.5 text-muted-foreground" style={{ width: '1.1rem', height: '1.1rem' }} />
                        }
                    </button>

                    {/* Settings */}
                    <button onClick={() => navigate('/settings')}
                        className="p-2 rounded-xl hover:bg-secondary/60 transition-colors border border-border/50"
                        title="Settings">
                        <Settings className="text-muted-foreground" style={{ width: '1.1rem', height: '1.1rem' }} />
                    </button>

                    {/* Admin */}
                    {user?.is_admin && (
                        <button onClick={() => navigate('/admin/dashboard')}
                            className="p-2 rounded-xl hover:bg-primary/10 transition-colors border border-primary/20"
                            title="Admin Dashboard">
                            <Shield className="text-primary" style={{ width: '1.1rem', height: '1.1rem' }} />
                        </button>
                    )}

                    {/* Add button */}
                    <button onClick={onAddClick}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:brightness-110 active:scale-95 transition-all shadow-md shadow-primary/25">
                        <Plus style={{ width: '1rem', height: '1rem' }} />
                        <span className="hidden sm:inline">{t('common.add_new')}</span>
                    </button>

                    {/* Divider */}
                    <div className="w-px h-7 bg-border/60 mx-1 hidden sm:block" />

                    {/* User avatar */}
                    <div className="flex items-center gap-2.5">
                        <div className="hidden lg:block text-right">
                            <p className="text-sm font-semibold text-foreground leading-tight">{user?.name}</p>
                            <p className="text-xs text-muted-foreground leading-tight">{user?.email}</p>
                        </div>
                        <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center">
                            <span className="text-xs font-bold text-primary">{initials}</span>
                        </div>
                        <button onClick={handleLogout}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors"
                            title={t('auth.logout')}>
                            <LogOut style={{ width: '1rem', height: '1rem' }} />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
