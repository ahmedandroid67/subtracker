import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Check, Zap, Users } from 'lucide-react';

const LEMON_STORE = 'sub-tracker'; // Replace with your actual store subdomain
const VARIANT_IDS = {
    PRO: '751629',
    FAMILY: '751625',
};

interface PricingProps {
    onClose?: () => void;
}

const PricingPage: React.FC<PricingProps> = ({ onClose }) => {
    const { user } = useAuth();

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
            icon: Zap,
            iconColor: 'text-gray-500',
            features: [
                'Up to 4 subscriptions',
                'Email notifications only',
                'Single currency (USD)',
                'Current month analytics'
            ],
            cta: null,
            current: user?.effective_tier === 'BASIC'
        },
        {
            id: 'PRO',
            name: 'Pro',
            price: '$2.99',
            period: '/month',
            yearlyPrice: '$29/year',
            icon: Zap,
            iconColor: 'text-primary',
            highlight: true,
            features: [
                'Unlimited subscriptions',
                'Email & Push notifications',
                '5 SMS reminders/month',
                'Multi-currency support',
                'Full analytics history',
                'Price tracking'
            ],
            cta: 'Upgrade to PRO',
            variantId: VARIANT_IDS.PRO,
            current: user?.tier === 'PRO'
        },
        {
            id: 'FAMILY',
            name: 'Family',
            price: '$9.99',
            period: '/month',
            yearlyPrice: '$99/year',
            icon: Users,
            iconColor: 'text-accent',
            features: [
                'Everything in PRO',
                'Up to 5 family members',
                '50 SMS reminders/month',
                'Receipt storage (1GB)',
                'CSV/PDF export for taxes'
            ],
            cta: 'Upgrade to FAMILY',
            variantId: VARIANT_IDS.FAMILY,
            current: user?.tier === 'FAMILY'
        }
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            {/* Header */}
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-foreground mb-4">Choose Your Plan</h1>
                <p className="text-xl text-muted-foreground">Select the perfect plan for your subscription tracking needs</p>
            </div>

            {/* Pricing Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {tiers.map((tier) => {
                    const Icon = tier.icon;
                    return (
                        <div
                            key={tier.id}
                            className={`relative rounded-2xl p-8 border-2 transition-all ${tier.highlight
                                    ? 'border-primary bg-primary/5 scale-105 shadow-xl'
                                    : 'border-border bg-card'
                                } ${tier.current ? 'ring-2 ring-green-500' : ''}`}
                        >
                            {tier.highlight && (
                                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                                    Most Popular
                                </div>
                            )}

                            {tier.current && (
                                <div className="absolute -top-4 right-4 bg-green-500 text-white px-4 py-1 rounded-full text-xs font-bold">
                                    Current Plan
                                </div>
                            )}

                            {/* Icon & Title */}
                            <div className="text-center mb-6">
                                <Icon className={`w-12 h-12 mx-auto mb-4 ${tier.iconColor}`} />
                                <h3 className="text-2xl font-bold text-foreground">{tier.name}</h3>
                            </div>

                            {/* Pricing */}
                            <div className="text-center mb-8">
                                <div className="text-4xl font-bold text-primary mb-2">{tier.price}</div>
                                <div className="text-sm text-muted-foreground mb-1">{tier.period}</div>
                                {tier.yearlyPrice && (
                                    <div className="text-xs text-muted-foreground">or {tier.yearlyPrice}</div>
                                )}
                            </div>

                            {/* Features */}
                            <ul className="space-y-4 mb-8">
                                {tier.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                        <span className="text-foreground">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            {/* CTA Button */}
                            {tier.cta ? (
                                <button
                                    onClick={() => handleCheckout(tier.variantId!)}
                                    disabled={tier.current}
                                    className={`w-full py-4 rounded-xl font-bold transition-all ${tier.current
                                            ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                                            : tier.highlight
                                                ? 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20'
                                                : 'bg-secondary/10 hover:bg-secondary/20 text-foreground'
                                        }`}
                                >
                                    {tier.current ? 'Current Plan' : tier.cta}
                                </button>
                            ) : (
                                <div className="text-center text-muted-foreground text-sm py-4">
                                    Your current plan
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Footer */}
            <div className="text-center mt-12 text-sm text-muted-foreground">
                🔒 Secure payment powered by Lemon Squeezy • Cancel anytime • 14-day money-back guarantee
            </div>
        </div>
    );
};

export default PricingPage;
