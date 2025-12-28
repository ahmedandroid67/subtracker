from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, PaymentMethod, Subscription
from datetime import datetime

payment_methods_bp = Blueprint('payment_methods', __name__)

@payment_methods_bp.route('', methods=['GET'])
@jwt_required()
def get_payment_methods():
    user_id = get_jwt_identity()
    methods = PaymentMethod.query.filter_by(user_id=user_id).all()
    return jsonify([m.to_dict() for m in methods]), 200

@payment_methods_bp.route('', methods=['POST'])
@jwt_required()
def create_payment_method():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if not all(k in data for k in ('name', 'last4', 'expiry_month', 'expiry_year')):
        return jsonify({'error': 'Missing required fields'}), 400
    
    new_method = PaymentMethod(
        user_id=user_id,
        name=data['name'],
        last4=data['last4'],
        brand=data.get('brand', 'Unknown'),
        expiry_month=data['expiry_month'],
        expiry_year=data['expiry_year']
    )
    
    db.session.add(new_method)
    db.session.commit()
    
    return jsonify(new_method.to_dict()), 201

@payment_methods_bp.route('/<id>', methods=['DELETE'])
@jwt_required()
def delete_payment_method(id):
    user_id = get_jwt_identity()
    method = PaymentMethod.query.filter_by(id=id, user_id=user_id).first()
    
    if not method:
        return jsonify({'error': 'Payment method not found'}), 404
    
    db.session.delete(method)
    db.session.commit()
    
    return jsonify({'message': 'Payment method deleted successfully'}), 200

@payment_methods_bp.route('/<id>/bulk-update', methods=['PUT'])
@jwt_required()
def bulk_update_subscriptions(id):
    """Link multiple subscriptions to this payment method"""
    user_id = get_jwt_identity()
    data = request.get_json()
    subscription_ids = data.get('subscription_ids', [])
    
    if not subscription_ids:
        return jsonify({'error': 'No subscription IDs provided'}), 400
    
    # Ensure the payment method belongs to the user
    method = PaymentMethod.query.filter_by(id=id, user_id=user_id).first()
    if not method:
        return jsonify({'error': 'Payment method not found'}), 404
        
    # Update subscriptions
    subscriptions = Subscription.query.filter(
        Subscription.id.in_(subscription_ids),
        Subscription.user_id == user_id
    ).all()
    
    for sub in subscriptions:
        sub.payment_method_id = id
        
    db.session.commit()
    
    return jsonify({'message': f'Updated {len(subscriptions)} subscriptions'}), 200

@payment_methods_bp.route('/expiring', methods=['GET'])
@jwt_required()
def get_expiring_cards():
    """Get cards expiring within the next 30 days"""
    user_id = get_jwt_identity()
    methods = PaymentMethod.query.filter_by(user_id=user_id).all()
    expiring = [m.to_dict() for m in methods if m.is_expiring_soon()]
    return jsonify(expiring), 200
