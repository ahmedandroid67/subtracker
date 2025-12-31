import React, { useState } from 'react';
import { FileDown, FileText, Download, Loader, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

const ExportReports: React.FC = () => {
    const { user } = useAuth();
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002';

    // Check if user has FAMILY tier
    const canExport = user?.effective_tier === 'FAMILY';

    const handleExport = async (format: 'csv' | 'pdf') => {
        setLoading(true);
        setMessage(null);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/api/export/subscriptions?format=${format}&year=${selectedYear}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    responseType: 'blob'
                }
            );

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `subtracker_export_${selectedYear}.${format}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            setMessage({
                type: 'success',
                text: `${format.toUpperCase()} file downloaded successfully!`
            });
        } catch (error: any) {
            console.error('Export error:', error);
            if (error.response?.status === 403) {
                setMessage({
                    type: 'error',
                    text: 'CSV/PDF export is only available for FAMILY plan users.'
                });
            } else {
                setMessage({
                    type: 'error',
                    text: 'Export failed. Please try again.'
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

    if (!canExport) {
        return (
            <div className="card p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <FileDown className="w-5 h-5 text-primary" />
                    {t('settings.export_reports') || 'Export Reports'}
                </h3>

                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-500 p-6 rounded-xl">
                    <div className="flex items-start gap-3 mb-4">
                        <Zap className="w-6 h-6 shrink-0 mt-0.5" />
                        <div>
                            <p className="font-bold text-lg mb-2">FAMILY Plan Feature</p>
                            <p className="text-sm opacity-90">
                                CSV/PDF export for tax filing is exclusively available for FAMILY plan subscribers.
                            </p>
                        </div>
                    </div>
                    <button
                        className="btn-primary w-full mt-2"
                        onClick={() => window.location.href = '/pricing'}
                    >
                        Upgrade to FAMILY
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="card p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <FileDown className="w-5 h-5 text-primary" />
                {t('settings.export_reports') || 'Export for Taxes'}
            </h3>

            <p className="text-sm text-muted-foreground mb-6">
                Download your subscription data in CSV or PDF format for tax filing and expense tracking.
            </p>

            {message && (
                <div className={`p-4 rounded-xl mb-4 ${message.type === 'success'
                        ? 'bg-green-500/10 border border-green-500/20 text-green-600'
                        : 'bg-red-500/10 border border-red-500/20 text-red-600'
                    }`}>
                    <p className="text-sm font-medium">{message.text}</p>
                </div>
            )}

            <div className="space-y-4">
                {/* Year Selection */}
                <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                        Select Tax Year
                    </label>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="input-field w-full"
                        disabled={loading}
                    >
                        {years.map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>

                {/* Export Buttons */}
                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => handleExport('csv')}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-secondary/10 hover:bg-secondary/20 text-foreground rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <Loader className="w-5 h-5 animate-spin" />
                        ) : (
                            <FileText className="w-5 h-5" />
                        )}
                        Export CSV
                    </button>

                    <button
                        onClick={() => handleExport('pdf')}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                    >
                        {loading ? (
                            <Loader className="w-5 h-5 animate-spin" />
                        ) : (
                            <Download className="w-5 h-5" />
                        )}
                        Export PDF
                    </button>
                </div>

                {/* Info Note */}
                <div className="bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 p-4 rounded-xl mt-4">
                    <p className="text-xs font-medium">
                        📊 The export includes all your subscriptions with costs, billing cycles, and annual totals - perfect for tax deductions!
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ExportReports;
