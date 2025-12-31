import React from 'react';
import { X, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface UpgradeModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentTier: string;
    reason?: string;
}

const LEMON_STORE = 'sub-tracker'; // Replace with your actual store subdomain
const VARIANT_IDS = {
    PRO: '751629',
    FAMILY: '751625',
};

const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose, reason }) => {
    const { user } = useAuth();

    if (!isOpen) return null;

    const handleCheckout = (variantId: string) => {
        if (!user?.id) {
            alert('Please log in to upgrade');
            return;
        }

        // Build Lemon Squeezy checkout URL with user_id in custom_data
        const checkoutUrl = `https://${LEMON_STORE}.lemonsqueezy.com/checkout/buy/${variantId}?checkout[custom][user_id]=${user.id}`;

        // Open in new tab
        window.open(checkoutUrl, '_blank');
    };

    const tiers = [
        {
            id: 'BASIC',
            name: 'Basic',
            price: 'Free',
            period: 'Forever',
            icon: '📦',
            features: [
                'Up to 4 subscriptions',
                'Email notifications only',
                'Single currency'
            ],
            disabled: true,
            description: ''
        },
        {
            id: 'PRO',
            name: 'Pro',
            price: '$2.99',
            period: '/month',
            yearlyPrice: '$29',
            icon: '⚡',
            highlight: true,
            features: [
                'Unlimited subscriptions',
                'Email & Push notifications',
                '5 SMS reminders/month',
                'Multi-currency support',
                'Full analytics history',
                'Price tracking'
            ],
            description: 'Most Popular',
            cta: 'Upgrade to PRO'
        },
        {
            id: 'FAMILY',
            name: 'Family',
            price: '$9.99',
            period: '/month',
            yearlyPrice: '$99',
            icon: '👨\u200d👩\u200d👧\u200d👦',
            features: [
                'Everything in PRO',
                'Up to 5 family members',
                '50 SMS reminders/month',
                'Receipt storage (1GB)',
                'CSV/PDF export for taxes'
            ],
            description: 'Best Value',
            cta: 'Upgrade to FAMILY'
        }
    ];

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border border-border shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 bg-card/95 backdrop-blur-lg border-b border-border p-6 flex justify-between items-center z-10">
                    <div>
                        <h2 className="text-2xl font-bold text-foreground">Upgrade Your Plan</h2>
                        {reason && <p className="text-sm text-red-500 mt-1">{reason}</p>}
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-secondary/20 rounded-lg transition">
                        <X className="w-5 h-5 text-muted-foreground" />
                    </button>
                </div>

                {/* Pricing Tiers */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    {tiers.map((tier) => (
                        <div
                            key={tier.id}
                            className={`relative rounded-xl p-6 border-2 transition-all ${tier.highlight
                                ? 'border-primary bg-primary/5 scale-105'
                                : 'border-border bg-card'
                                } ${tier.disabled ? 'opacity-60' : 'hover:shadow-lg'}`}
                        >
                            {tier.highlight && (
                                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-xs font-bold">
                                    {tier.description}
                                </div>
                            )}

                            {/* Icon & Title */}
                            <div className="text-center mb-4">
                                <div className="text-4xl mb-2">{tier.icon}</div>
                                <h3 className="text-xl font-bold text-foreground">{tier.name}</h3>
                                {tier.description && !tier.highlight && (
                                    <p className="text-xs text-muted-foreground">{tier.description}</p>
                                )}
                            </div>

                            {/* Pricing */}
                            <div className="text-center mb-6">
                                <div className="text-3xl font-bold text-primary">{tier.price}</div>
                                <div className="text-sm text-muted-foreground">{tier.period}</div>
                                {tier.yearlyPrice && (
                                    <div className="text-xs text-muted-foreground mt-1">
                                        or {tier.yearlyPrice}/year
                                    </div>
                                )}
                            </div>

                            {/* Features */}
                            <ul className="space-y-3 mb-6">
                                {tier.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm">
                                        <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                        <span className="text-foreground">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            {/* CTA Button */}
                            {tier.cta && (
                                <button
                                    onClick={() => tier.id === 'PRO' ? handleCheckout(VARIANT_IDS.PRO) : handleCheckout(VARIANT_IDS.FAMILY)}
                                    disabled={tier.disabled}
                                    className={`w-full py-3 rounded-xl font-bold transition-all ${tier.highlight
                                        ? 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20'
                                        : 'bg-secondary/10 hover:bg-secondary/20 text-foreground'
                                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                    {tier.cta}
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="bg-secondary/5 p-4 text-center text-sm text-muted-foreground border-t border-border">
                    <p>🔒 Secure payment powered by Lemon Squeezy • Cancel anytime • 14-day money-back guarantee</p>
                </div>
            </div>
        </div>
    );
};

export default UpgradeModal;
