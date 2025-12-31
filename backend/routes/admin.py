from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from models import db, User, Subscription, NotificationLog
from functools import wraps
from sqlalchemy import func
from datetime import datetime, timedelta
from decimal import Decimal

admin_bp = Blueprint('admin', __name__)

def admin_required(f):
    @wraps(f)
    @jwt_required()
    def decorated_function(*args, **kwargs):
        claims = get_jwt()
        # Double check with DB as requested: "Ensure admin status is verified server-side on every request, not just from token"
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Super Admin access required'}), 403
            
        # Logging admin action
        print(f"[ADMIN ACTION] {user.email} accessed {request.path} at {datetime.utcnow()}")
        
        return f(*args, **kwargs)
    return decorated_function

@admin_bp.route('/statistics', methods=['GET'])
@admin_required
def get_platform_statistics():
    """Get platform-wide statistics for super admin"""
    try:
        total_users = User.query.count()
        total_subscriptions = Subscription.query.count()
        active_subscriptions = Subscription.query.filter_by(status='active').count()
        
        # Calculate platform revenue (sum of all active subscription costs)
        # Note: This is an approximation if currencies are different, but usually we aggregate in home currency or base
        # For simplicity, we'll sum the cost directly or use a base currency if we had one.
        # Since subscriptions have different currencies, a true "revenue" would need conversion.
        # For this requirement, we'll just sum them for now or assume USD for total if not specified.
        # Let's just sum the raw costs for now as a placeholder for "Total Platform Items Value"
        active_subs = Subscription.query.filter_by(status='active').all()
        # In a real app, we'd use the CurrencyConverter here.
        total_revenue = sum([float(sub.cost) for sub in active_subs])
        
        # New users this month
        first_of_month = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        new_users = User.query.filter(User.created_at >= first_of_month).count()
        
        # Popular categories
        categories = db.session.query(
            Subscription.category, 
            func.count(Subscription.id).label('count')
        ).group_by(Subscription.category).order_by(func.count(Subscription.id).desc()).limit(10).all()
        
        popular_categories = [{'category': cat, 'count': count} for cat, count in categories]
        
        # Average subscriptions per user
        avg_subs = total_subscriptions / total_users if total_users > 0 else 0
        
        return jsonify({
            'total_users': total_users,
            'total_subscriptions': total_subscriptions,
            'active_subscriptions': active_subscriptions,
            'total_revenue': round(total_revenue, 2),
            'new_users_month': new_users,
            'popular_categories': popular_categories,
            'avg_subscriptions_per_user': round(avg_subs, 2)
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_all_users():
    """Get all users with their statistics"""
    try:
        users = User.query.all()
        user_list = []
        
        for user in users:
            sub_count = Subscription.query.filter_by(user_id=user.id).count()
            # Calculate total spending for this user (active only)
            active_subs = Subscription.query.filter_by(user_id=user.id, status='active').all()
            total_spending = sum([float(sub.cost) for sub in active_subs])
            
            user_list.append({
                'id': user.id,
                'email': user.email,
                'name': user.name,
                'is_admin': user.is_admin,
                'is_blocked': user.is_blocked,
                'tier': user.tier,
                'effective_tier': user.effective_tier,
                'trial_ends_at': user.trial_ends_at.isoformat() if user.trial_ends_at else None,
                'created_at': user.created_at.isoformat() if user.created_at else None,
                'subscription_count': sub_count,
                'total_spending': round(total_spending, 2)
            })
            
        return jsonify(user_list), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/categories', methods=['GET'])
@admin_required
def get_all_categories():
    """Get statistics grouped by category"""
    try:
        categories_data = db.session.query(
            Subscription.category,
            func.count(Subscription.id).label('subscription_count'),
            func.sum(Subscription.cost).label('total_spending'),
            func.count(func.distinct(Subscription.user_id)).label('unique_users')
        ).group_by(Subscription.category).all()
        
        result = []
        for cat, sub_count, spending, user_count in categories_data:
            result.append({
                'category': cat or 'Uncategorized',
                'subscription_count': sub_count,
                'total_spending': float(spending or 0),
                'unique_users': user_count
            })
            
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/user-growth', methods=['GET'])
@admin_required
def get_user_growth():
    """Get user registration growth grouped by month/year"""
    try:
        # Group by year and month
        growth = db.session.query(
            func.extract('year', User.created_at).label('year'),
            func.extract('month', User.created_at).label('month'),
            func.count(User.id).label('count')
        ).group_by('year', 'month').order_by('year', 'month').all()
        
        result = []
        for year, month, count in growth:
            month_label = datetime(int(year), int(month), 1).strftime('%b %Y')
            result.append({
                'label': month_label,
                'year': int(year),
                'month': int(month),
                'count': count
            })
            
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/subscription-trends', methods=['GET'])
@admin_required
def get_subscription_trends():
    """Return most popular services with user count and revenue"""
    try:
        trends = db.session.query(
            Subscription.service_name,
            func.count(Subscription.user_id.distinct()).label('user_count'),
            func.sum(Subscription.cost).label('revenue'),
            Subscription.logo,
            Subscription.color
        ).group_by(Subscription.service_name, Subscription.logo, Subscription.color)\
         .order_by(func.count(Subscription.id).desc())\
         .limit(10).all()
        
        result = []
        for name, u_count, rev, logo, color in trends:
            result.append({
                'name': name,
                'user_count': u_count,
                'revenue': float(rev or 0),
                'logo': logo,
                'color': color
            })
            
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users/<user_id>', methods=['GET'])
@admin_required
def get_user_details(user_id):
    """Get detailed information about a specific user"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        subscriptions = Subscription.query.filter_by(user_id=user_id).all()
        
        return jsonify({
            'user': user.to_dict(),
            'subscriptions': [sub.to_dict() for sub in subscriptions]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users/<user_id>', methods=['PUT'])
@admin_required
def update_user(user_id):
    """Update user information as admin"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        data = request.get_json()
        
        if 'name' in data:
            user.name = data['name']
        if 'email' in data:
            # Check if email is already taken by another user
            existing = User.query.filter_by(email=data['email']).first()
            if existing and existing.id != user_id:
                return jsonify({'error': 'Email already in use'}), 400
            user.email = data['email']
        if 'is_admin' in data:
            user.is_admin = data['is_admin']
            
        db.session.commit()
        return jsonify({'message': 'User updated successfully', 'user': user.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users/<user_id>/block', methods=['POST'])
@admin_required
def toggle_user_block(user_id):
    """Toggle block status for a user"""
    try:
        current_admin_id = get_jwt_identity()
        if current_admin_id == user_id:
            return jsonify({'error': 'You cannot block yourself'}), 400
            
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        user.is_blocked = not user.is_blocked
        db.session.commit()
        
        status = "blocked" if user.is_blocked else "unblocked"
        return jsonify({'message': f'User {status} successfully', 'is_blocked': user.is_blocked}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users/<user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    """Delete a user from the platform"""
    try:
        current_admin_id = get_jwt_identity()
        if current_admin_id == user_id:
            return jsonify({'error': 'You cannot delete yourself'}), 400
            
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        db.session.delete(user)
        db.session.commit()
        return jsonify({'message': 'User deleted successfully from platform'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users/<user_id>/tier', methods=['PUT'])
@admin_required
def update_user_tier(user_id):
    """Manually update a user's subscription tier (Superadmin control)"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        data = request.get_json()
        new_tier = data.get('tier')
        
        if not new_tier or new_tier.upper() not in ['BASIC', 'PRO', 'FAMILY']:
            return jsonify({'error': 'Invalid tier. Must be BASIC, PRO, or FAMILY'}), 400
        
        user.tier = new_tier.upper()
        
        # If admin manually upgrades to PRO/FAMILY, clear trial
        if new_tier.upper() in ['PRO', 'FAMILY']:
            user.trial_ends_at = None
            user.downgrade_warning_sent = False
        
        db.session.commit()
        
        print(f"[ADMIN ACTION] Tier for {user.email} changed to {new_tier} by admin")
        
        return jsonify({
            'message': f'User tier updated to {new_tier}',
            'user': user.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
