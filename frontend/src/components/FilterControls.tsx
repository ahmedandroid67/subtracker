import React from 'react';
import { Search, Filter, SortAsc, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface FilterControlsProps {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    selectedCategory: string;
    onCategoryChange: (value: string) => void;
    sortBy: string;
    onSortChange: (value: string) => void;
    showTrialsOnly: boolean;
    onTrialsToggle: () => void;
    onClearFilters: () => void;
    hasActiveFilters: boolean;
}

const FilterControls: React.FC<FilterControlsProps> = ({
    searchQuery,
    onSearchChange,
    selectedCategory,
    onCategoryChange,
    sortBy,
    onSortChange,
    showTrialsOnly,
    onTrialsToggle,
    onClearFilters,
    hasActiveFilters,
}) => {
    const { t } = useTranslation();
    const categories = [
        { value: 'all', label: t('common.all_categories') },
        { value: 'Entertainment', label: t('categories.entertainment') },
        { value: 'Development', label: t('categories.development') },
        { value: 'Productivity', label: t('categories.productivity') },
        { value: 'Cloud Storage', label: t('categories.cloud storage') },
        { value: 'Communication', label: t('categories.communication') },
        { value: 'Other', label: t('categories.other') }
    ];

    const sortOptions = [
        { value: 'name-asc', label: t('filters.sort.name_asc') },
        { value: 'cost-asc', label: t('filters.sort.cost_asc') },
        { value: 'cost-desc', label: t('filters.sort.cost_desc') },
        { value: 'date-asc', label: t('filters.sort.date_asc') },
    ];

    return (
        <div className="w-full mb-6 space-y-4">
            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder={t('filters.search_placeholder')}
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
            </div>



            {/* Filters Row */}
            <div className="flex flex-wrap gap-3 items-center">
                {/* Category Filter */}
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    <select
                        value={selectedCategory}
                        onChange={(e) => onCategoryChange(e.target.value)}
                        className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        {categories.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                                {cat.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Sort */}
                <div className="flex items-center gap-2">
                    <SortAsc className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    <select
                        value={sortBy}
                        onChange={(e) => onSortChange(e.target.value)}
                        className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        {sortOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Trials Toggle */}
                <label className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <input
                        type="checkbox"
                        checked={showTrialsOnly}
                        onChange={onTrialsToggle}
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2"
                    />
                    <span className="text-sm text-gray-900 dark:text-white">{t('filters.show_only_trials')}</span>
                </label>

                {/* Clear Filters */}
                {hasActiveFilters && (
                    <button
                        onClick={onClearFilters}
                        className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-700 dark:text-red-400 rounded-lg transition-colors text-sm font-medium"
                    >
                        <X className="w-4 h-4" />
                        {t('filters.clear_filters')}
                    </button>
                )}
            </div>
        </div>
    );
};

export default FilterControls;
