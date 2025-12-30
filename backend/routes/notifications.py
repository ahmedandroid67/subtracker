from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, PushSubscription
import os
from pywebpush import webpush, WebPushException
from config import Config

notifications_bp = Blueprint('notifications', __name__)

VAPID_CLAIMS = {
    "sub": Config.VAPID_CLAIMS_EMAIL
}

@notifications_bp.route('/push/vapid-public-key', methods=['GET'])
@jwt_required()
def get_vapid_public_key():
    """Get the VAPID public key for frontend subscription"""
    if not Config.VAPID_PUBLIC_KEY:
        return jsonify({'error': 'VAPID public key not configured in environment'}), 500
    return jsonify({'publicKey': Config.VAPID_PUBLIC_KEY}), 200

@notifications_bp.route('/push/subscribe', methods=['POST'])
@jwt_required()
def subscribe():
    """Save a push subscription for the current user"""
    try:
        user_id = get_jwt_identity()
        subscription_data = request.get_json()
        
        if not subscription_data or 'endpoint' not in subscription_data:
            return jsonify({'error': 'Invalid subscription data'}), 400
            
        # Check if subscription already exists for this user
        existing = PushSubscription.query.filter_by(
            user_id=user_id, 
            endpoint=subscription_data['endpoint']
        ).first()
        
        if existing:
            return jsonify({'message': 'Already subscribed'}), 200
            
        # Create new subscription
        new_sub = PushSubscription(
            user_id=user_id,
            endpoint=subscription_data['endpoint'],
            p256dh=subscription_data['keys']['p256dh'],
            auth=subscription_data['keys']['auth']
        )
        
        db.session.add(new_sub)
        db.session.commit()
        
        return jsonify({'message': 'Subscribed to push notifications'}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@notifications_bp.route('/push/test', methods=['POST'])
@jwt_required()
def send_test_push():
    """Send a test push notification to all user's subscriptions"""
    try:
        user_id = get_jwt_identity()
        subscriptions = PushSubscription.query.filter_by(user_id=user_id).all()
        
        if not Config.VAPID_PRIVATE_KEY:
            return jsonify({'error': 'VAPID private key not configured in environment'}), 500
            
        if not subscriptions:
            return jsonify({'error': 'No subscriptions found for user'}), 404
            
        results = []
        for sub in subscriptions:
            try:
                webpush(
                    subscription_info={
                        "endpoint": sub.endpoint,
                        "keys": {
                            "p256dh": sub.p256dh,
                            "auth": sub.auth
                        }
                    },
                    data="Test Push Notification from SubTracker! 📊",
                    vapid_private_key=Config.VAPID_PRIVATE_KEY,
                    vapid_claims=VAPID_CLAIMS
                )
                results.append({'endpoint': sub.endpoint, 'status': 'sent'})
            except WebPushException as ex:
                if ex.response and ex.response.status_code == 410:
                    # GONE - subscription expired or removed
                    db.session.delete(sub)
                    results.append({'endpoint': sub.endpoint, 'status': 'removed'})
                else:
                    results.append({'endpoint': sub.endpoint, 'status': 'failed', 'error': str(ex)})
        
        db.session.commit()
        return jsonify({'results': results}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
