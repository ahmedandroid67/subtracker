import { Search, Filter, SortAsc, X, FlaskConical } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Category } from '../types';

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
    userCategories: Category[];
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
    userCategories,
}) => {
    const { t } = useTranslation();

    const categories = [
        { value: 'all', label: t('common.all_categories') },
        ...userCategories.map(c => ({ value: c.name, label: c.name }))
    ];

    const sortOptions = [
        { value: 'name-asc', label: t('filters.sort.name_asc') },
        { value: 'cost-asc', label: t('filters.sort.cost_asc') },
        { value: 'cost-desc', label: t('filters.sort.cost_desc') },
        { value: 'date-asc', label: t('filters.sort.date_asc') },
    ];

    return (
        <div className="w-full space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
                {/* Search Bar */}
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <input
                        type="text"
                        placeholder={t('filters.search_placeholder')}
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full pl-11 pr-4 py-2.5 bg-card border border-border/60 rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all text-sm"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => onSearchChange('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* Category */}
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <select
                        value={selectedCategory}
                        onChange={(e) => onCategoryChange(e.target.value)}
                        className="pl-9 pr-8 py-2.5 bg-card border border-border/60 rounded-xl text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 appearance-none cursor-pointer transition-all min-w-[140px]"
                    >
                        {categories.map((cat) => (
                            <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                    </select>
                </div>

                {/* Sort */}
                <div className="relative">
                    <SortAsc className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <select
                        value={sortBy}
                        onChange={(e) => onSortChange(e.target.value)}
                        className="pl-9 pr-8 py-2.5 bg-card border border-border/60 rounded-xl text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 appearance-none cursor-pointer transition-all min-w-[140px]"
                    >
                        {sortOptions.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Pills row */}
            <div className="flex flex-wrap gap-2 items-center">
                {/* Trials toggle pill */}
                <button
                    onClick={onTrialsToggle}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        showTrialsOnly
                            ? 'bg-orange-500/15 border-orange-500/40 text-orange-500'
                            : 'bg-card border-border/60 text-muted-foreground hover:border-orange-500/30 hover:text-orange-500'
                    }`}
                >
                    <FlaskConical className="w-3.5 h-3.5" />
                    {t('filters.show_only_trials')}
                </button>

                {/* Clear filters */}
                {hasActiveFilters && (
                    <button
                        onClick={onClearFilters}
                        className="flex items-center gap-1.5 px-4 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-full transition-all text-xs font-semibold"
                    >
                        <X className="w-3.5 h-3.5" />
                        {t('filters.clear_filters')}
                    </button>
                )}
            </div>
        </div>
    );
};

export default FilterControls;
