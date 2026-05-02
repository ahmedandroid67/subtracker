from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Subscription, User
from datetime import datetime, timedelta
from decimal import Decimal
from services.currency import CurrencyConverter
from services.billing import to_monthly_cost

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/monthly-total', methods=['GET'])
@jwt_required()
def get_monthly_total():
    """Calculate total monthly spending in home currency"""
    try:
        current_user_id = get_jwt_identity()
        
        user = User.query.get(current_user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        month = int(request.args.get('month', datetime.utcnow().month))
        year = int(request.args.get('year', datetime.utcnow().year))
        
        user_ids = [current_user_id]
        if user.family_owner_id:
            user_ids.append(user.family_owner_id)
            
        subscriptions = Subscription.query.filter(
            Subscription.user_id.in_(user_ids),
            Subscription.status == 'active'
        ).all()
        
        converter = CurrencyConverter()
        total = Decimal('0.00')
        
        for sub in subscriptions:
            converted_cost = converter.convert(float(sub.cost), sub.currency, user.home_currency)
            monthly_cost = to_monthly_cost(Decimal(str(converted_cost)), sub.billing_cycle)
            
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
        
        user = User.query.get(current_user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        user_ids = [current_user_id]
        if user.family_owner_id:
            user_ids.append(user.family_owner_id)
            
        subscriptions = Subscription.query.filter(
            Subscription.user_id.in_(user_ids),
            Subscription.status == 'active'
        ).all()
        
        converter = CurrencyConverter()
        category_totals = {}
        
        for sub in subscriptions:
            category = sub.category or 'Uncategorized'
            converted_cost = converter.convert(float(sub.cost), sub.currency, user.home_currency)
            monthly_cost = to_monthly_cost(Decimal(str(converted_cost)), sub.billing_cycle)
            
            if sub.is_shared and sub.my_share_percentage:
                monthly_cost = monthly_cost * (sub.my_share_percentage / Decimal('100'))
            
            if category not in category_totals:
                category_totals[category] = {'category': category, 'total': Decimal('0.00'), 'count': 0}
            
            category_totals[category]['total'] += monthly_cost
            category_totals[category]['count'] += 1
        
        result = [
            {
                'category': cat_data['category'],
                'total': float(cat_data['total']),
                'count': cat_data['count'],
                'currency': user.home_currency
            }
            for cat_data in category_totals.values()
        ]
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
        
        user_ids = [current_user_id]
        if user.family_owner_id:
            user_ids.append(user.family_owner_id)
            
        subscriptions = Subscription.query.filter(
            Subscription.user_id.in_(user_ids)
        ).all()
        
        converter = CurrencyConverter()
        now = datetime.utcnow()
        trends = []
        
        for i in range(11, -1, -1):
            year = now.year
            month = now.month - i
            while month <= 0:
                month += 12
                year -= 1
            
            month_label = datetime(year, month, 1).strftime('%b')
            monthly_total = Decimal('0.00')
            
            for sub in subscriptions:
                month_end = datetime(year, month, 28)
                if sub.start_date and sub.start_date > month_end.date():
                    continue
                if sub.status == 'cancelled':
                    continue

                converted_cost = converter.convert(float(sub.cost), sub.currency, user.home_currency)
                contribution = to_monthly_cost(Decimal(str(converted_cost)), sub.billing_cycle)
                
                if sub.is_shared and sub.my_share_percentage:
                    contribution = contribution * (sub.my_share_percentage / Decimal('100'))
                    
                monthly_total += contribution
                
            trends.append({
                'month': month_label,
                'year': year,
                'spending': float(monthly_total)
            })
            
        return jsonify(trends), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
