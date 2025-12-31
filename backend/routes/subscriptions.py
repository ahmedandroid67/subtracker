from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Subscription
from datetime import datetime, timedelta
from decimal import Decimal

subscriptions_bp = Blueprint('subscriptions', __name__)

@subscriptions_bp.route('', methods=['GET'])
@jwt_required()
def get_subscriptions():
    """Get all user subscriptions"""
    try:
        current_user_id = get_jwt_identity()
        from models import User
        user = User.query.get(current_user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        # Get filter parameters
        status = request.args.get('status', 'active')
        
        # Query subscriptions: own subscriptions + owner's subscriptions if in a family
        from sqlalchemy import or_
        user_ids = [current_user_id]
        if user.family_owner_id:
            user_ids.append(user.family_owner_id)
            
        subscriptions = Subscription.query.filter(
            Subscription.user_id.in_(user_ids),
            Subscription.status == status
        ).all()
        
        return jsonify([sub.to_dict() for sub in subscriptions]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@subscriptions_bp.route('', methods=['POST'])
@jwt_required()
def create_subscription():
    """Create a new subscription"""
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        # Check tier limits
        from models import User
        from services.tier_service import can_add_subscription
        
        user = User.query.get(current_user_id)
        can_add, reason = can_add_subscription(user)
        
        if not can_add:
            return jsonify({
                'error': reason,
                'upgrade_required': True,
                'current_tier': user.effective_tier
            }), 402  # Payment Required
        
        # Validate required fields
        if not data or not data.get('service_name') or not data.get('cost') or not data.get('next_billing_date'):
            return jsonify({'error': 'service_name, cost, and next_billing_date are required'}), 400
        
        # Create new subscription
        new_subscription = Subscription(
            user_id=current_user_id,
            service_name=data.get('service_name'),
            logo=data.get('logo', '📦'),
            color=data.get('color', '#6366f1'),
            category=data.get('category'),
            cost=Decimal(str(data.get('cost'))),
            currency=data.get('currency', 'USD').upper(),
            billing_cycle=data.get('billing_cycle', 'Monthly'),
            billing_cycle_value=data.get('billing_cycle_value', 1),
            start_date=datetime.strptime(data.get('start_date'), '%Y-%m-%d').date() if data.get('start_date') else datetime.utcnow().date(),
            next_billing_date=datetime.strptime(data.get('next_billing_date'), '%Y-%m-%d').date(),
            trial_end_date=datetime.strptime(data.get('trial_end_date'), '%Y-%m-%d').date() if data.get('trial_end_date') else None,
            reminder_days=data.get('reminder_days', 3),
            notification_enabled=data.get('notification_enabled', True),
            is_trial=data.get('is_trial', False),
            is_shared=data.get('is_shared', False),
            shared_with_count=data.get('shared_with_count'),
            my_share_percentage=Decimal(str(data.get('my_share_percentage', 100.00))),
            notes=data.get('notes'),
            status='active'
        )
        
        db.session.add(new_subscription)
        db.session.commit()
        
        # Immediate notification check: if renewal is within the reminder window, send now
        try:
            days_until = (new_subscription.next_billing_date - datetime.utcnow().date()).days
            if new_subscription.notification_enabled and 0 <= days_until <= new_subscription.reminder_days:
                from services.notifications import send_renewal_reminder
                send_renewal_reminder(new_subscription, user)
        except Exception as e:
            print(f"Error sending immediate reminder: {e}")
            
        return jsonify(new_subscription.to_dict()), 201
        
    except ValueError as e:
        db.session.rollback()
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@subscriptions_bp.route('/<subscription_id>', methods=['GET'])
@jwt_required()
def get_subscription(subscription_id):
    """Get a single subscription"""
    try:
        current_user_id = get_jwt_identity()
        
        subscription = Subscription.query.filter_by(
            id=subscription_id,
            user_id=current_user_id
        ).first()
        
        if not subscription:
            return jsonify({'error': 'Subscription not found'}), 404
        
        return jsonify(subscription.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@subscriptions_bp.route('/<subscription_id>', methods=['PUT'])
@jwt_required()
def update_subscription(subscription_id):
    """Update a subscription"""
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        subscription = Subscription.query.filter_by(
            id=subscription_id,
            user_id=current_user_id
        ).first()
        
        if not subscription:
            return jsonify({'error': 'Subscription not found'}), 404
        
        # Update fields
        if 'service_name' in data:
            subscription.service_name = data['service_name']
        if 'logo' in data:
            subscription.logo = data['logo']
        if 'color' in data:
            subscription.color = data['color']
        if 'category' in data:
            subscription.category = data['category']
        if 'cost' in data:
            subscription.cost = Decimal(str(data['cost']))
        if 'currency' in data:
            subscription.currency = data['currency'].upper()
        if 'billing_cycle' in data:
            subscription.billing_cycle = data['billing_cycle']
        if 'billing_cycle_value' in data:
            subscription.billing_cycle_value = data['billing_cycle_value']
        if 'next_billing_date' in data:
            subscription.next_billing_date = datetime.strptime(data['next_billing_date'], '%Y-%m-%d').date()
        if 'trial_end_date' in data:
            subscription.trial_end_date = datetime.strptime(data['trial_end_date'], '%Y-%m-%d').date() if data['trial_end_date'] else None
        if 'reminder_days' in data:
            subscription.reminder_days = data['reminder_days']
        if 'notification_enabled' in data:
            subscription.notification_enabled = data['notification_enabled']
        if 'is_trial' in data:
            subscription.is_trial = data['is_trial']
        if 'is_shared' in data:
            subscription.is_shared = data['is_shared']
        if 'shared_with_count' in data:
            subscription.shared_with_count = data['shared_with_count']
        if 'my_share_percentage' in data:
            subscription.my_share_percentage = Decimal(str(data['my_share_percentage']))
        if 'notes' in data:
            subscription.notes = data['notes']
        if 'status' in data:
            subscription.status = data['status']
        
        subscription.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify(subscription.to_dict()), 200
        
    except ValueError as e:
        db.session.rollback()
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@subscriptions_bp.route('/<subscription_id>', methods=['DELETE'])
@jwt_required()
def delete_subscription(subscription_id):
    """Cancel/soft delete a subscription"""
    try:
        current_user_id = get_jwt_identity()
        
        subscription = Subscription.query.filter_by(
            id=subscription_id,
            user_id=current_user_id
        ).first()
        
        if not subscription:
            return jsonify({'error': 'Subscription not found'}), 404
        
        # Soft delete - change status to cancelled
        subscription.status = 'cancelled'
        subscription.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({'message': 'Subscription cancelled successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@subscriptions_bp.route('/upcoming', methods=['GET'])
@jwt_required()
def get_upcoming_subscriptions():
    """Get subscriptions due in the next 30 days"""
    try:
        current_user_id = get_jwt_identity()
        
        # Calculate date range
        today = datetime.utcnow().date()
        thirty_days_later = today + timedelta(days=30)
        
        # Query subscriptions
        subscriptions = Subscription.query.filter(
            Subscription.user_id == current_user_id,
            Subscription.status == 'active',
            Subscription.next_billing_date >= today,
            Subscription.next_billing_date <= thirty_days_later
        ).order_by(Subscription.next_billing_date.asc()).all()
        
        return jsonify([sub.to_dict() for sub in subscriptions]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
