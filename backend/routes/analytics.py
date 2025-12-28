from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Subscription, User
from datetime import datetime
from decimal import Decimal
from services.currency import CurrencyConverter

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/monthly-total', methods=['GET'])
@jwt_required()
def get_monthly_total():
    """Calculate total monthly spending in home currency"""
    try:
        current_user_id = get_jwt_identity()
        
        # Get user to get home currency
        user = User.query.get(current_user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get month and year from query params
        month = int(request.args.get('month', datetime.utcnow().month))
        year = int(request.args.get('year', datetime.utcnow().year))
        
        # Get all active subscriptions
        subscriptions = Subscription.query.filter_by(
            user_id=current_user_id,
            status='active'
        ).all()
        
        # Initialize converter
        converter = CurrencyConverter()
        
        # Calculate total
        total = Decimal('0.00')
        
        for sub in subscriptions:
            # Convert cost to home currency
            converted_cost = converter.convert(
                float(sub.cost),
                sub.currency,
                user.home_currency
            )
            
            # Adjust for billing cycle
            if sub.billing_cycle == 'Daily':
                days_in_month = 30  # Approximate
                monthly_cost = Decimal(str(converted_cost)) * days_in_month
            elif sub.billing_cycle == 'Weekly':
                monthly_cost = Decimal(str(converted_cost)) * Decimal('4.33')  # Average weeks per month
            elif sub.billing_cycle == 'Monthly':
                monthly_cost = Decimal(str(converted_cost))
            elif sub.billing_cycle == 'Quarterly':
                monthly_cost = Decimal(str(converted_cost)) / Decimal('3')
            elif sub.billing_cycle == 'Yearly':
                monthly_cost = Decimal(str(converted_cost)) / Decimal('12')
            else:  # One-time
                monthly_cost = Decimal('0.00')
            
            # Apply share percentage if shared
            if sub.is_shared and sub.my_share_percentage:
                monthly_cost = monthly_cost * (sub.my_share_percentage / Decimal('100'))
            
            total += monthly_cost
        
        return jsonify({
            'month': month,
            'year': year,
            'total': float(total),
            'currency': user.home_currency,
            'subscription_count': len(subscriptions)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@analytics_bp.route('/by-category', methods=['GET'])
@jwt_required()
def get_by_category():
    """Get spending breakdown by category"""
    try:
        current_user_id = get_jwt_identity()
        
        # Get user to get home currency
        user = User.query.get(current_user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get all active subscriptions
        subscriptions = Subscription.query.filter_by(
            user_id=current_user_id,
            status='active'
        ).all()
        
        # Initialize converter
        converter = CurrencyConverter()
        
        # Group by category
        category_totals = {}
        
        for sub in subscriptions:
            category = sub.category or 'Uncategorized'
            
            # Convert cost to home currency
            converted_cost = converter.convert(
                float(sub.cost),
                sub.currency,
                user.home_currency
            )
            
            # Adjust for billing cycle to get monthly equivalent
            if sub.billing_cycle == 'Daily':
                monthly_cost = Decimal(str(converted_cost)) * 30
            elif sub.billing_cycle == 'Weekly':
                monthly_cost = Decimal(str(converted_cost)) * Decimal('4.33')
            elif sub.billing_cycle == 'Monthly':
                monthly_cost = Decimal(str(converted_cost))
            elif sub.billing_cycle == 'Quarterly':
                monthly_cost = Decimal(str(converted_cost)) / Decimal('3')
            elif sub.billing_cycle == 'Yearly':
                monthly_cost = Decimal(str(converted_cost)) / Decimal('12')
            else:  # One-time
                monthly_cost = Decimal('0.00')
            
            # Apply share percentage if shared
            if sub.is_shared and sub.my_share_percentage:
                monthly_cost = monthly_cost * (sub.my_share_percentage / Decimal('100'))
            
            if category not in category_totals:
                category_totals[category] = {
                    'category': category,
                    'total': Decimal('0.00'),
                    'count': 0
                }
            
            category_totals[category]['total'] += monthly_cost
            category_totals[category]['count'] += 1
        
        # Convert to list and format
        result = [
            {
                'category': cat_data['category'],
                'total': float(cat_data['total']),
                'count': cat_data['count'],
                'currency': user.home_currency
            }
            for cat_data in category_totals.values()
        ]
        
        # Sort by total descending
        result.sort(key=lambda x: x['total'], reverse=True)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
