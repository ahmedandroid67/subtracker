from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Subscription, User
from datetime import datetime, timedelta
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
        
        # Get all relevant subscriptions (own + owner's if in family)
        user_ids = [current_user_id]
        if user.family_owner_id:
            user_ids.append(user.family_owner_id)
            
        subscriptions = Subscription.query.filter(
            Subscription.user_id.in_(user_ids),
            Subscription.status == 'active'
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
        
        # Get all relevant subscriptions (own + owner's if in family)
        user_ids = [current_user_id]
        if user.family_owner_id:
            user_ids.append(user.family_owner_id)
            
        subscriptions = Subscription.query.filter(
            Subscription.user_id.in_(user_ids),
            Subscription.status == 'active'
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

@analytics_bp.route('/trends', methods=['GET'])
@jwt_required()
def get_spending_trends():
    """Calculate monthly spending trends for the last 12 months"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        # Get all relevant subscriptions (own + owner's if in family)
        user_ids = [current_user_id]
        if user.family_owner_id:
            user_ids.append(user.family_owner_id)
            
        subscriptions = Subscription.query.filter(
            Subscription.user_id.in_(user_ids)
        ).all()
        
        converter = CurrencyConverter()
        now = datetime.utcnow()
        trends = []
        
        # Calculate for last 12 months
        for i in range(11, -1, -1):
            # Calculate month and year
            month_date = now - timedelta(days=i*30) # Simple approximation for month stepping
            # More accurate month stepping
            year = now.year
            month = now.month - i
            while month <= 0:
                month += 12
                year -= 1
            
            month_label = datetime(year, month, 1).strftime('%b')
            monthly_total = Decimal('0.00')
            
            for sub in subscriptions:
                # Only count if subscription was active during this month
                # For simplicity, we check if start_date <= end of this month
                month_end = datetime(year, month, 28) # Safe end of month
                if sub.start_date and sub.start_date > month_end.date():
                    continue
                    
                # If subscription is cancelled, check if it was cancelled before this month
                # (Assuming status logic for now)
                if sub.status == 'cancelled':
                    continue # Simple skip for now
                
                # Convert and calculate monthly cost contribution
                converted_cost = converter.convert(float(sub.cost), sub.currency, user.home_currency)
                
                # Logic for "was it billed this month?"
                # For simplicity in "Trends", we usually show the monthly equivalent cost
                cost_value = Decimal(str(converted_cost))
                
                if sub.billing_cycle == 'Daily':
                    contribution = cost_value * 30
                elif sub.billing_cycle == 'Weekly':
                    contribution = cost_value * Decimal('4.33')
                elif sub.billing_cycle == 'Monthly':
                    contribution = cost_value
                elif sub.billing_cycle == 'Quarterly':
                    contribution = cost_value / 3
                elif sub.billing_cycle == 'Yearly':
                    contribution = cost_value / 12
                else:
                    contribution = Decimal('0.00')
                
                if sub.is_shared and sub.my_share_percentage:
                    contribution = contribution * (sub.my_share_percentage / 100)
                    
                monthly_total += contribution
                
            trends.append({
                'month': month_label,
                'year': year,
                'spending': float(monthly_total)
            })
            
        return jsonify(trends), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
