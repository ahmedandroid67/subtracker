from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import bcrypt
import uuid
from models import db, User, Category
from config import Config
from services.notifications import send_verification_email, send_password_reset_email, send_admin_new_user_notification
from datetime import datetime, timedelta
from app import limiter

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
@limiter.limit("10 per minute")
def register():
    """Register a new user"""
    try:
        data = request.get_json()
        
        if not data or not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Email and password are required'}), 400
        
        email = data.get('email').lower().strip()
        password = data.get('password')
        name = data.get('name', '').strip()
        
        # Password strength validation
        if len(password) < 8:
            return jsonify({'error': 'Password must be at least 8 characters long'}), 400
        if not any(c.isupper() for c in password):
            return jsonify({'error': 'Password must contain at least one uppercase letter'}), 400
        if not any(c.isdigit() for c in password):
            return jsonify({'error': 'Password must contain at least one number'}), 400
        home_currency = data.get('home_currency', 'USD').upper()
        
        if home_currency not in Config.SUPPORTED_CURRENCIES:
            return jsonify({'error': f'Currency must be one of: {", ".join(Config.SUPPORTED_CURRENCIES)}'}), 400
        
        existing_user = User.query.filter_by(email=email).first()
        if existing_user:
            return jsonify({
                'error': 'Email already registered',
                'is_verified': existing_user.is_verified
            }), 409
        
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(rounds=12))
        verification_token = str(uuid.uuid4())
        user_id = str(uuid.uuid4())
        trial_end_date = datetime.utcnow() + timedelta(days=14)
        
        new_user = User(
            id=user_id,
            email=email,
            password_hash=password_hash.decode('utf-8'),
            name=name if name else None,
            home_currency=home_currency,
            is_verified=False,
            verification_token=verification_token,
            is_admin=(email == "k.ahmed.lara@gmail.com"),
            tier='PRO',
            trial_ends_at=trial_end_date
        )
        
        db.session.add(new_user)
        
        default_categories = [
            {'name': 'Entertainment', 'icon': '🎮', 'color': '#6366f1'},
            {'name': 'Development', 'icon': '💻', 'color': '#10b981'},
            {'name': 'Productivity', 'icon': '📈', 'color': '#f59e0b'},
            {'name': 'Cloud Storage', 'icon': '☁️', 'color': '#06b6d4'},
            {'name': 'Communication', 'icon': '💬', 'color': '#8b5cf6'},
            {'name': 'Other', 'icon': '📁', 'color': '#64748b'}
        ]
        
        for cat_data in default_categories:
            category = Category(
                user_id=new_user.id,
                name=cat_data['name'],
                icon=cat_data['icon'],
                color=cat_data['color']
            )
            db.session.add(category)
            
        db.session.commit()
        
        send_verification_email(new_user, verification_token)
        send_admin_new_user_notification(new_user)
        
        return jsonify({
            'message': 'Registration successful! Please check your email to verify your account.'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/login', methods=['POST'])
@limiter.limit("20 per minute; 100 per hour")
def login():
    """Login an existing user"""
    try:
        data = request.get_json()
        
        if not data or not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Email and password are required'}), 400
        
        email = data.get('email').lower().strip()
        password = data.get('password')
        
        user = User.query.filter_by(email=email).first()
        if not user:
            return jsonify({'error': 'Invalid email or password'}), 401
        
        if not bcrypt.checkpw(password.encode('utf-8'), user.password_hash.encode('utf-8')):
            return jsonify({'error': 'Invalid email or password'}), 401
            
        if not user.is_verified:
            return jsonify({
                'error': 'Email not verified. Please check your inbox or resend the verification email.',
                'not_verified': True
            }), 403

        if user.is_blocked:
            return jsonify({'error': 'Your account has been suspended by an administrator.'}), 403
        
        access_token = create_access_token(
            identity=user.id,
            additional_claims={'is_admin': user.is_admin}
        )
        
        return jsonify({
            'access_token': access_token,
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/verify-email', methods=['GET'])
def verify_email():
    """Verify user's email address"""
    try:
        token = request.args.get('token')
        if not token:
            return jsonify({'error': 'Verification token is required'}), 400
            
        user = User.query.filter_by(verification_token=token).first()
        if not user:
            return jsonify({'error': 'Invalid or expired verification token'}), 400
            
        user.is_verified = True
        user.verification_token = None
        db.session.commit()
        
        return jsonify({'message': 'Email verified successfully! You can now log in.'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/resend-verification', methods=['POST'])
@limiter.limit("5 per minute")
def resend_verification():
    """Resend email verification link"""
    try:
        data = request.get_json()
        if not data or not data.get('email'):
            return jsonify({'error': 'Email is required'}), 400
            
        email = data.get('email').lower().strip()
        user = User.query.filter_by(email=email).first()
        
        if not user:
            return jsonify({'message': 'If an account exists with this email, a verification link has been sent.'}), 200
            
        if user.is_verified:
            return jsonify({'error': 'Email is already verified'}), 400
            
        verification_token = str(uuid.uuid4())
        user.verification_token = verification_token
        db.session.commit()
        
        send_verification_email(user, verification_token)
        
        return jsonify({'message': 'Verification link sent!'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """Get current authenticated user"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify(user.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """Update user profile information"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        data = request.get_json()
        
        if 'name' in data:
            user.name = data.get('name', '').strip()
            
        if 'home_currency' in data:
            currency = data.get('home_currency', 'USD').upper()
            
            if user.effective_tier == 'BASIC' and currency != 'USD':
                return jsonify({
                    'error': 'Multi-currency support requires PRO or FAMILY plan. Please upgrade to change your currency.',
                    'upgrade_required': True
                }), 403
            
            if currency in Config.SUPPORTED_CURRENCIES:
                user.home_currency = currency
            else:
                return jsonify({'error': f'Unsupported currency. Supported: {", ".join(Config.SUPPORTED_CURRENCIES)}'}), 400
        
        if 'default_view' in data:
            user.default_view = data.get('default_view')
            
        if 'date_format' in data:
            user.date_format = data.get('date_format')
        
        if 'email_renewal_enabled' in data:
            user.email_renewal_enabled = bool(data['email_renewal_enabled'])
        
        if 'email_trial_enabled' in data:
            user.email_trial_enabled = bool(data['email_trial_enabled'])
        
        if 'theme' in data:
            if data['theme'] in ('dark', 'light'):
                user.theme = data['theme']
        
        if 'monthly_budget' in data:
            budget = data['monthly_budget']
            user.monthly_budget = float(budget) if budget not in (None, '', 0, '0') else None
        
        db.session.commit()
        
        return jsonify({
            'message': 'Profile updated successfully',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/change-password', methods=['PUT'])
@jwt_required()
@limiter.limit("10 per hour")
def change_password():
    """Change user password"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        data = request.get_json()
        current_password = data.get('current_password')
        new_password = data.get('new_password')
        
        if not current_password or not new_password:
            return jsonify({'error': 'Current and new passwords are required'}), 400
            
        if not bcrypt.checkpw(current_password.encode('utf-8'), user.password_hash.encode('utf-8')):
            return jsonify({'error': 'Invalid current password'}), 401
            
        password_hash = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt(rounds=12))
        user.password_hash = password_hash.decode('utf-8')
        
        db.session.commit()
        
        return jsonify({'message': 'Password changed successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/request-password-reset', methods=['POST'])
@limiter.limit("5 per minute")
def request_password_reset():
    """Request a password reset link"""
    try:
        data = request.get_json()
        if not data or not data.get('email'):
            return jsonify({'error': 'Email is required'}), 400
            
        email = data.get('email').lower().strip()
        user = User.query.filter_by(email=email).first()
        
        if not user:
            return jsonify({'message': 'If an account exists with this email, a reset link has been sent.'}), 200
            
        reset_token = str(uuid.uuid4())
        user.reset_token = reset_token
        user.reset_token_expiry = datetime.utcnow() + timedelta(hours=1)
        db.session.commit()
        
        send_password_reset_email(user, reset_token)
        
        return jsonify({'message': 'Password reset link sent! Please check your email.'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    """Reset password using token"""
    try:
        data = request.get_json()
        if not data or not data.get('token') or not data.get('password'):
            return jsonify({'error': 'Token and new password are required'}), 400
            
        token = data.get('token')
        new_password = data.get('password')
        
        user = User.query.filter_by(reset_token=token).first()
        
        if not user or not user.reset_token_expiry or user.reset_token_expiry < datetime.utcnow():
            return jsonify({'error': 'Invalid or expired reset token'}), 400
            
        password_hash = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt(rounds=12))
        
        user.password_hash = password_hash.decode('utf-8')
        user.reset_token = None
        user.reset_token_expiry = None
        db.session.commit()
        
        return jsonify({'message': 'Password reset successfully! You can now log in.'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
