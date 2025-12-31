"""
Tier Management Service
Handles subscription tier limits and feature checks
"""
from datetime import datetime

# Tier Limits Configuration
TIER_LIMITS = {
    'BASIC': {
        'max_subscriptions': 4,
        'max_sms_per_month': 0,
        'multi_currency': False,
        'analytics_history': False,
        'features': ['email_notifications']  # Only email, no push
    },
    'PRO': {
        'max_subscriptions': 12,  # Up to 12 subscriptions
        'max_sms_per_month': 5,
        'multi_currency': True,
        'analytics_history': True,
        'features': ['email_notifications', 'push_notifications', 'sms_notifications', 'price_tracking']
    },
    'FAMILY': {
        'max_subscriptions': float('inf'),  # Unlimited
        'max_sms_per_month': 50,
        'multi_currency': True,
        'analytics_history': True,
        'features': ['email_notifications', 'push_notifications', 'sms_notifications', 'price_tracking', 'receipt_storage', 'csv_export']
    }
}


def get_tier_limits(tier):
    """Get limits for a specific tier"""
    return TIER_LIMITS.get(tier.upper(), TIER_LIMITS['BASIC'])


def can_add_subscription(user):
    """
    Check if user can add another subscription based on their tier
    Returns tuple: (can_add: bool, reason: str)
    """
    effective_tier = user.effective_tier
    limits = get_tier_limits(effective_tier)
    
    # Count active subscriptions
    from models import Subscription
    current_count = Subscription.query.filter_by(
        user_id=user.id,
        status='active'
    ).count()
    
    max_allowed = limits['max_subscriptions']
    
    if current_count >= max_allowed:
        return False, f"You've reached the {effective_tier} plan limit of {int(max_allowed)} subscriptions. Upgrade to add more!"
    
    return True, ""


def can_send_sms(user):
    """
    Check if user can send SMS based on their tier
    Returns tuple: (can_send: bool, reason: str, remaining: int)
    """
    effective_tier = user.effective_tier
    limits = get_tier_limits(effective_tier)
    
    max_sms = limits['max_sms_per_month']
    
    if max_sms == 0:
        return False, "SMS notifications require PRO or FAMILY plan", 0
    
    # Count SMS sent this month
    from models import NotificationLog
    from datetime import datetime
    from calendar import monthrange
    
    now = datetime.utcnow()
    first_day = datetime(now.year, now.month, 1)
    last_day_num = monthrange(now.year, now.month)[1]
    last_day = datetime(now.year, now.month, last_day_num, 23, 59, 59)
    
    sms_count = NotificationLog.query.join(
        'subscription'
    ).filter(
        NotificationLog.notification_type == 'sms_reminder',
        NotificationLog.sent_at >= first_day,
        NotificationLog.sent_at <= last_day
    ).filter_by(user_id=user.id).count()
    
    remaining = max_sms - sms_count
    
    if sms_count >= max_sms:
        return False, f"Monthly SMS limit reached ({max_sms}). Upgrade to send more!", 0
    
    return True, "", remaining


def can_use_feature(user, feature):
    """
    Check if a specific feature is available for user's tier
    Returns bool
    """
    effective_tier = user.effective_tier
    limits = get_tier_limits(effective_tier)
    
    return feature in limits.get('features', [])


def get_upgrade_message(user):
    """Generate personalized upgrade message based on user's current state"""
    if user.is_trial_active:
        days_left = (user.trial_ends_at - datetime.utcnow()).days
        return {
            'type': 'trial_ending',
            'message': f"Your PRO trial ends in {days_left} days. Upgrade now to keep unlimited tracking!",
            'days_left': days_left
        }
    
    if user.tier == 'BASIC':
        from models import Subscription
        sub_count = Subscription.query.filter_by(user_id=user.id, status='active').count()
        return {
            'type': 'upgrade_prompt',
            'message': f"You're using {sub_count}/4 subscriptions. Upgrade to PRO for unlimited tracking at only $2.99/month!",
            'usage_percent': int((sub_count / 4) * 100)
        }
    
    return None
