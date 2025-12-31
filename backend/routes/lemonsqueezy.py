from flask import Blueprint, request, jsonify
import hmac
import hashlib
import os
from models import db, User
from datetime import datetime

lemonsqueezy_bp = Blueprint('lemonsqueezy', __name__)

# Variant ID to Tier Mapping
VARIANT_TIER_MAP = {
    '751629': 'PRO',      # Pro Plan
    '751625': 'FAMILY',   # Premium/Family Plan
}

def verify_signature(payload, signature):
    """Verify Lemon Squeezy webhook signature"""
    secret = os.getenv('LEMONSQUEEZY_WEBHOOK_SECRET')
    if not secret:
        print("WARNING: LEMONSQUEEZY_WEBHOOK_SECRET not configured")
        return False
    
    computed_signature = hmac.new(
        secret.encode('utf-8'),
        payload,
        hashlib.sha256
    ).hexdigest()
    
    return hmac.compare_digest(computed_signature, signature)

@lemonsqueezy_bp.route('/webhooks/lemon', methods=['POST'])
def handle_lemon_webhook():
    """Handle Lemon Squeezy webhook events"""
    try:
        # Get signature from header
        signature = request.headers.get('X-Signature')
        if not signature:
            return jsonify({'error': 'Missing signature'}), 401
        
        # Verify signature
        payload = request.get_data()
        if not verify_signature(payload, signature):
            print("[LEMON WEBHOOK] Invalid signature")
            return jsonify({'error': 'Invalid signature'}), 401
        
        # Parse event
        event = request.get_json()
        event_name = event.get('meta', {}).get('event_name')
        
        print(f"[LEMON WEBHOOK] Received event: {event_name}")
        
        # Extract data
        data = event.get('data', {})
        attributes = data.get('attributes', {})
        
        # Get user_id from custom_data
        custom_data = event.get('meta', {}).get('custom_data', {})
        user_id = custom_data.get('user_id')
        
        if not user_id:
            print("[LEMON WEBHOOK] No user_id in custom_data")
            return jsonify({'error': 'No user_id provided'}), 400
        
        # Find user
        user = User.query.get(user_id)
        if not user:
            print(f"[LEMON WEBHOOK] User {user_id} not found")
            return jsonify({'error': 'User not found'}), 404
        
        # Handle different events
        if event_name == 'subscription_created':
            handle_subscription_created(user, attributes)
        elif event_name == 'subscription_updated':
            handle_subscription_updated(user, attributes)
        elif event_name == 'subscription_cancelled' or event_name == 'subscription_expired':
            handle_subscription_expired(user, attributes)
        elif event_name == 'subscription_resumed':
            handle_subscription_resumed(user, attributes)
        else:
            print(f"[LEMON WEBHOOK] Unhandled event: {event_name}")
        
        return jsonify({'success': True}), 200
        
    except Exception as e:
        print(f"[LEMON WEBHOOK] Error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

def handle_subscription_created(user, attributes):
    """Handle subscription_created event"""
    variant_id = str(attributes.get('variant_id'))
    subscription_id = str(attributes.get('id'))
    customer_id = str(attributes.get('customer_id'))
    update_url = attributes.get('urls', {}).get('update_payment_method')
    
    # Map variant to tier
    tier = VARIANT_TIER_MAP.get(variant_id, 'BASIC')
    
    print(f"[LEMON] Activating {tier} plan for user {user.email} (variant: {variant_id})")
    
    # Update user
    user.tier = tier
    user.lemon_customer_id = customer_id
    user.lemon_subscription_id = subscription_id
    user.lemon_variant_id = variant_id
    user.lemon_update_url = update_url
    user.trial_ends_at = None  # Clear trial
    user.downgrade_warning_sent = False
    
    db.session.commit()
    print(f"[LEMON] User {user.email} upgraded to {tier}")

def handle_subscription_updated(user, attributes):
    """Handle subscription_updated event - Plan changes"""
    variant_id = str(attributes.get('variant_id'))
    new_tier = VARIANT_TIER_MAP.get(variant_id, user.tier)
    
    if new_tier != user.tier:
        print(f"[LEMON] User {user.email} plan changed: {user.tier} → {new_tier}")
        user.tier = new_tier
        user.lemon_variant_id = variant_id
        db.session.commit()
    else:
        print(f"[LEMON] Subscription updated for {user.email} (no tier change)")

def handle_subscription_expired(user, attributes):
    """Handle subscription_expired or subscription_cancelled"""
    print(f"[LEMON] Subscription expired for {user.email}, downgrading to BASIC")
    
    user.tier = 'BASIC'
    user.lemon_subscription_id = None
    user.lemon_variant_id = None
    user.lemon_update_url = None
    
    db.session.commit()
    print(f"[LEMON] User {user.email} downgraded to BASIC")

def handle_subscription_resumed(user, attributes):
    """Handle subscription_resumed event"""
    variant_id = str(attributes.get('variant_id'))
    tier = VARIANT_TIER_MAP.get(variant_id, 'PRO')
    subscription_id = str(attributes.get('id'))
    
    print(f"[LEMON] Subscription resumed for {user.email}, reactivating {tier}")
    
    user.tier = tier
    user.lemon_subscription_id = subscription_id
    user.lemon_variant_id = variant_id
    
    db.session.commit()
    print(f"[LEMON] User {user.email} reactivated on {tier}")
