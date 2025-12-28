"""
SMS API endpoints for Twilio integration
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User
from sms_service import sms_service
import random
import string
from datetime import datetime, timedelta

sms_bp = Blueprint('sms', __name__)

# In-memory storage for verification codes (in production, use Redis or database)
verification_codes = {}

def generate_verification_code():
    """Generate a 6-digit verification code"""
    return ''.join(random.choices(string.digits, k=6))

@sms_bp.route('/send-verification', methods=['POST'])
@jwt_required()
def send_verification():
    """Send SMS verification code to phone number"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        phone_number = data.get('phone_number')
        
        if not phone_number:
            return jsonify({'error': 'Phone number is required'}), 400
        
        # Generate verification code
        code = generate_verification_code()
        
        # Store code with expiration (10 minutes)
        verification_codes[phone_number] = {
            'code': code,
            'user_id': user_id,
            'expires_at': datetime.utcnow() + timedelta(minutes=10)
        }
        
        # Send SMS via Twilio
        result = sms_service.send_verification_code(phone_number, code)
        
        if result.get('success'):
            return jsonify({
                'message': 'Verification code sent successfully',
                'message_sid': result.get('message_sid')
            }), 200
        else:
            return jsonify({'error': result.get('error', 'Failed to send SMS')}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sms_bp.route('/verify-code', methods=['POST'])
@jwt_required()
def verify_code():
    """Verify the SMS code and update user phone"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        phone_number = data.get('phone_number')
        code = data.get('code')
        
        if not phone_number or not code:
            return jsonify({'error': 'Phone number and code are required'}), 400
        
        # Check if code exists and is valid
        stored_data = verification_codes.get(phone_number)
        
        if not stored_data:
            return jsonify({'error': 'No verification code found'}), 400
        
        if stored_data['expires_at'] < datetime.utcnow():
            del verification_codes[phone_number]
            return jsonify({'error': 'Verification code expired'}), 400
        
        if stored_data['code'] != code:
            return jsonify({'error': 'Invalid verification code'}), 400
        
        if stored_data['user_id'] != user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        # Update user with verified phone
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        user.phone_number = phone_number
        user.phone_verified = True
        db.session.commit()
        
        # Clean up verification code
        del verification_codes[phone_number]
        
        return jsonify({
            'message': 'Phone verified successfully',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@sms_bp.route('/settings', methods=['PUT'])
@jwt_required()
def update_sms_settings():
    """Update SMS notification settings"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Update SMS settings
        if 'sms_enabled' in data:
            # Can only enable SMS if phone is verified
            if data['sms_enabled'] and not user.phone_verified:
                return jsonify({'error': 'Phone must be verified to enable SMS'}), 400
            user.sms_enabled = data['sms_enabled']
        
        if 'sms_reminder_days' in data:
            user.sms_reminder_days = data['sms_reminder_days']
        
        db.session.commit()
        
        return jsonify({
            'message': 'SMS settings updated successfully',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@sms_bp.route('/test', methods=['POST'])
@jwt_required()
def send_test_sms():
    """Send a test SMS to verify integration works"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user or not user.phone_verified:
            return jsonify({'error': 'Phone not verified'}), 400
        
        message = f"""🎉 Test SMS from SubTracker!

Your SMS notifications are working perfectly.

You'll receive reminders {user.sms_reminder_days} day(s) before your subscriptions renew.

Happy tracking! 📊"""
        
        result = sms_service.send_sms(user.phone_number, message)
        
        if result.get('success'):
            return jsonify({
                'message': 'Test SMS sent successfully',
                'message_sid': result.get('message_sid')
            }), 200
        else:
            return jsonify({'error': result.get('error', 'Failed to send test SMS')}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500
