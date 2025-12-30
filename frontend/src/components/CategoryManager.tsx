import React, { useState, useEffect } from 'react';
import { categoriesAPI } from '../services/api';
import { Category } from '../types';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Edit2, Check, X, Folder } from 'lucide-react';

const CategoryManager: React.FC = () => {
    const { t } = useTranslation();
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const data = await categoriesAPI.getAll();
            setCategories(data);
        } catch (err) {
            setError(t('categories.error_load'));
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        try {
            const newCat = await categoriesAPI.create({ name: newCategoryName.trim() });
            setCategories([...categories, newCat]);
            setNewCategoryName('');
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || t('categories.error_add'));
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!window.confirm(t('categories.delete_confirm', { name }))) return;

        try {
            await categoriesAPI.delete(id);
            setCategories(categories.filter(c => c.id !== id));
        } catch (err) {
            setError(t('categories.error_delete'));
        }
    };

    const startEditing = (category: Category) => {
        setEditingId(category.id);
        setEditingName(category.name);
    };

    const handleUpdate = async (id: string) => {
        if (!editingName.trim()) return;

        try {
            const updated = await categoriesAPI.update(id, { name: editingName.trim() });
            setCategories(categories.map(c => c.id === id ? updated : c));
            setEditingId(null);
            setError(null);
        } catch (err) {
            setError(t('categories.error_update'));
        }
    };

    if (loading) return <div className="py-4 text-center text-muted-foreground italic">{t('categories.loading')}</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                    <Folder className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-foreground">{t('categories.manage_title')}</h3>
                    <p className="text-sm text-muted-foreground">{t('categories.manage_desc')}</p>
                </div>
            </div>

            {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">
                    {error}
                </div>
            )}

            {/* List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((category) => (
                    <div key={category.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-border group">
                        {editingId === category.id ? (
                            <div className="flex items-center gap-2 w-full">
                                <input
                                    type="text"
                                    value={editingName}
                                    onChange={(e) => setEditingName(e.target.value)}
                                    className="flex-1 px-2 py-1 bg-white dark:bg-gray-800 border border-primary rounded text-sm focus:outline-none"
                                    autoFocus
                                />
                                <button onClick={() => handleUpdate(category.id)} className="text-green-500 hover:text-green-600">
                                    <Check className="w-4 h-4" />
                                </button>
                                <button onClick={() => setEditingId(null)} className="text-red-500 hover:text-red-600">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-3">
                                    <span className="text-lg">{category.icon}</span>
                                    <span className="font-medium text-foreground">
                                        {t(`categories.${category.name.toLowerCase()}`, category.name)}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => startEditing(category)}
                                        className="p-1.5 text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(category.id, category.name)}
                                        className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>

            {/* Add New */}
            <form onSubmit={handleAdd} className="flex gap-2">
                <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder={t('categories.add_placeholder')}
                    className="flex-1 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                    type="submit"
                    disabled={!newCategoryName.trim()}
                    className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg font-bold transition-all disabled:opacity-50"
                >
                    <Plus className="w-4 h-4" />
                    {t('categories.add_button')}
                </button>
            </form>
        </div>
    );
};

export default CategoryManager;
