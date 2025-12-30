import React, { useState, useRef, useEffect } from 'react';
import { Search, Smile, X } from 'lucide-react';

const POPULAR_EMOJIS = [
    { category: 'Entertainment', emojis: ['🎬', '🎵', '🎧', '🎮', '📺', '📻', '📖', '📰', '🎥', '🎭'] },
    { category: 'Tech & SaaS', emojis: ['💻', '☁️', '📁', '🔒', '🤖', '⚡', '🌐', '📱', '🖱️', '🔋', '🛠️', '⚙️'] },
    { category: 'Utilities & Life', emojis: ['🏠', '💡', '💧', '🍔', '🏋️', '📦', '🚗', '🔌', '💊', '🧹', '🧺', '🚿'] },
    { category: 'Finance', emojis: ['💳', '💰', '🛍️', '💹', '🏦', '💎', '📈', '🎟️', '🏷️', '🪙'] },
    { category: 'Social & Other', emojis: ['📱', '💬', '👥', '✨', '🔥', '🌟', '🌈', '🚀', '📅', '📝', '🔔', '📧'] }
];

interface EmojiPickerProps {
    value: string;
    onChange: (emoji: string) => void;
    disabled?: boolean;
}

const EmojiPicker: React.FC<EmojiPickerProps> = ({ value, onChange, disabled }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const pickerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const filteredEmojis = POPULAR_EMOJIS.map(cat => ({
        ...cat,
        emojis: cat.emojis.filter(e => {
            // Very simple search for now, could be improved with descriptions
            return searchTerm === '' || e.includes(searchTerm);
        })
    })).filter(cat => cat.emojis.length > 0);

    return (
        <div className="relative" ref={pickerRef}>
            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={() => !disabled && setIsOpen(!isOpen)}
                    className={`h-14 w-16 flex items-center justify-center text-3xl bg-secondary/10 dark:bg-black/10 border border-border/20 dark:border-pink-500/10 rounded-2xl hover:bg-secondary/20 transition-all duration-200 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    disabled={disabled}
                >
                    {value || '📦'}
                </button>
                <div className="flex-1 relative">
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="input-field text-center font-mono"
                        placeholder="Emoji"
                        maxLength={2}
                        disabled={disabled}
                    />
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-muted-foreground/30">
                        <Smile className="w-4 h-4" />
                    </div>
                </div>
            </div>

            {isOpen && (
                <div className="absolute top-full mt-3 left-0 w-72 bg-card border border-border/50 rounded-3xl shadow-2xl z-[60] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300 backdrop-blur-xl border border-primary/20">
                    <div className="p-4 border-b border-border/50 dark:border-pink-500/10 bg-secondary/5 flex items-center gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search popular emojis..."
                                className="w-full pl-9 pr-3 py-2 bg-secondary/20 dark:bg-black/20 border border-border/10 rounded-xl text-xs focus:ring-1 focus:ring-primary outline-none transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="p-1.5 rounded-lg hover:bg-secondary/20 text-muted-foreground"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto p-4 custom-scrollbar">
                        {filteredEmojis.map((group) => (
                            <div key={group.category} className="mb-5 last:mb-0">
                                <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground/60 font-bold mb-3 ml-1">{group.category}</h4>
                                <div className="grid grid-cols-6 gap-2">
                                    {group.emojis.map((emoji) => (
                                        <button
                                            key={emoji}
                                            type="button"
                                            onClick={() => {
                                                onChange(emoji);
                                                setIsOpen(false);
                                            }}
                                            className={`w-10 h-10 flex items-center justify-center text-xl rounded-xl transition-all duration-200 hover:scale-125 hover:rotate-6 ${value === emoji ? 'bg-primary/20 scale-110' : 'hover:bg-primary/10'}`}
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="p-3 bg-secondary/10 dark:bg-black/20 border-t border-border/50 dark:border-pink-500/10 text-center">
                        <p className="text-[10px] text-muted-foreground italic">Tip: You can also paste any emoji or icon</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmojiPicker;
