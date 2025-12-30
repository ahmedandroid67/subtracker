from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Category, Subscription

categories_bp = Blueprint('categories', __name__)

@categories_bp.route('', methods=['GET'])
@jwt_required()
def get_categories():
    """Get all categories for the current user"""
    try:
        current_user_id = get_jwt_identity()
        categories = Category.query.filter_by(user_id=current_user_id).order_by(Category.name).all()
        
        # Seed default categories for existing users if they have none
        if not categories:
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
                    user_id=current_user_id,
                    name=cat_data['name'],
                    icon=cat_data['icon'],
                    color=cat_data['color']
                )
                db.session.add(category)
            db.session.commit()
            categories = Category.query.filter_by(user_id=current_user_id).order_by(Category.name).all()
            
        return jsonify([cat.to_dict() for cat in categories]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@categories_bp.route('', methods=['POST'])
@jwt_required()
def create_category():
    """Create a new category"""
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        if not data or not data.get('name'):
            return jsonify({'error': 'Category name is required'}), 400
            
        # Check if category already exists for this user
        existing = Category.query.filter_by(user_id=current_user_id, name=data.get('name')).first()
        if existing:
            return jsonify({'error': 'Category already exists'}), 409
            
        new_category = Category(
            user_id=current_user_id,
            name=data.get('name'),
            icon=data.get('icon', '📁'),
            color=data.get('color', '#6366f1')
        )
        
        db.session.add(new_category)
        db.session.commit()
        
        return jsonify(new_category.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@categories_bp.route('/<category_id>', methods=['PUT'])
@jwt_required()
def update_category(category_id):
    """Update a category"""
    try:
        current_user_id = get_jwt_identity()
        category = Category.query.filter_by(id=category_id, user_id=current_user_id).first()
        
        if not category:
            return jsonify({'error': 'Category not found'}), 404
            
        data = request.get_json()
        old_name = category.name
        
        if 'name' in data and data['name'] != old_name:
            new_name = data['name']
            category.name = new_name
            # Sync subscriptions
            Subscription.query.filter_by(user_id=current_user_id, category=old_name).update({Subscription.category: new_name})
            
        if 'icon' in data:
            category.icon = data['icon']
        if 'color' in data:
            category.color = data['color']
            
        db.session.commit()
        return jsonify(category.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@categories_bp.route('/<category_id>', methods=['DELETE'])
@jwt_required()
def delete_category(category_id):
    """Delete a category"""
    try:
        current_user_id = get_jwt_identity()
        category = Category.query.filter_by(id=category_id, user_id=current_user_id).first()
        
        if not category:
            return jsonify({'error': 'Category not found'}), 404
            
        # Reset subscriptions to 'Other'
        Subscription.query.filter_by(user_id=current_user_id, category=category.name).update({Subscription.category: 'Other'})
        
        db.session.delete(category)
        db.session.commit()
        
        return jsonify({'message': 'Category deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
