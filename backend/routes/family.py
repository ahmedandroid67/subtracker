from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, FamilyInvitation
from services.notifications import send_family_invitation_email
import uuid
from datetime import datetime, timedelta

family_bp = Blueprint('family', __name__)

@family_bp.route('/family/members', methods=['GET'])
@jwt_required()
def get_family_members():
    """List current family members and pending invites"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        # Only owners can manage family (or people with FAMILY tier)
        if user.tier != 'FAMILY':
            return jsonify({'error': 'Only FAMILY plan owners can manage family members'}), 403
            
        # Get active members
        members = User.query.filter_by(family_owner_id=current_user_id).all()
        
        # Get pending invites
        invites = FamilyInvitation.query.filter_by(owner_id=current_user_id, status='pending').all()
        
        return jsonify({
            'members': [m.to_dict() for m in members],
            'invites': [i.to_dict() for i in invites],
            'slots_used': len(members) + len(invites),
            'slots_total': 4
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@family_bp.route('/family/invite', methods=['POST'])
@jwt_required()
def invite_member():
    """Invite a new family member"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.tier != 'FAMILY':
            return jsonify({'error': 'FAMILY plan required to invite members'}), 403
            
        data = request.get_json()
        invite_email = data.get('email', '').lower().strip()
        
        if not invite_email:
            return jsonify({'error': 'Email is required'}), 400
            
        # Check if already a member or pending
        existing_member = User.query.filter_by(email=invite_email, family_owner_id=current_user_id).first()
        if existing_member:
            return jsonify({'error': 'User is already a member of your family'}), 400
            
        existing_invite = FamilyInvitation.query.filter_by(owner_id=current_user_id, email=invite_email, status='pending').first()
        if existing_invite:
            return jsonify({'error': 'Invitation already sent to this email'}), 400
            
        # Check slot limit
        members_count = User.query.filter_by(family_owner_id=current_user_id).count()
        invites_count = FamilyInvitation.query.filter_by(owner_id=current_user_id, status='pending').count()
        
        if (members_count + invites_count) >= 4:
            return jsonify({'error': 'You have reached the maximum limit of 4 family members'}), 400
            
        # Create invitation
        token = str(uuid.uuid4())
        invitation = FamilyInvitation(
            owner_id=current_user_id,
            email=invite_email,
            token=token
        )
        db.session.add(invitation)
        db.session.commit()
        
        # Send email
        send_family_invitation_email(user, invite_email, token)
        
        return jsonify({
            'message': f'Invitation sent to {invite_email}',
            'invitation': invitation.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@family_bp.route('/family/invitation/<token>', methods=['GET'])
def get_invitation_detail(token):
    """Get details about an invitation (public)"""
    try:
        invitation = FamilyInvitation.query.filter_by(token=token, status='pending').first()
        
        if not invitation:
            return jsonify({'error': 'Invalid or expired invitation'}), 404
            
        # Check expiration (7 days)
        if (datetime.utcnow() - invitation.created_at) > timedelta(days=7):
            invitation.status = 'expired'
            db.session.commit()
            return jsonify({'error': 'Invitation has expired'}), 400
            
        owner = User.query.get(invitation.owner_id)
        
        return jsonify({
            'email': invitation.email,
            'owner_name': owner.name or owner.email,
            'status': invitation.status
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@family_bp.route('/family/accept', methods=['POST'])
@jwt_required()
def accept_invite():
    """Accept a family invitation"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        data = request.get_json()
        token = data.get('token')
        
        if not token:
            return jsonify({'error': 'Token is required'}), 400
            
        invitation = FamilyInvitation.query.filter_by(token=token, status='pending').first()
        
        if not invitation:
            return jsonify({'error': 'Invalid or expired invitation'}), 404
            
        # Check expiration (7 days)
        if (datetime.utcnow() - invitation.created_at) > timedelta(days=7):
            invitation.status = 'expired'
            db.session.commit()
            return jsonify({'error': 'Invitation has expired'}), 400
            
        # Link user to owner
        user.family_owner_id = invitation.owner_id
        invitation.status = 'accepted'
        db.session.commit()
        
        return jsonify({
            'message': 'Successfully joined the family plan!',
            'owner_id': invitation.owner_id
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@family_bp.route('/family/member/<member_id>', methods=['DELETE'])
@jwt_required()
def remove_member(member_id):
    """Remove a family member (Owner only)"""
    try:
        current_user_id = get_jwt_identity()
        
        member = User.query.filter_by(id=member_id, family_owner_id=current_user_id).first()
        if not member:
            return jsonify({'error': 'Member not found in your family'}), 404
            
        member.family_owner_id = None
        db.session.commit()
        
        return jsonify({'message': f'Member {member.email} removed from family'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@family_bp.route('/family/invite/<invite_id>', methods=['DELETE'])
@jwt_required()
def cancel_invite(invite_id):
    """Cancel a pending invitation"""
    try:
        current_user_id = get_jwt_identity()
        
        invitation = FamilyInvitation.query.filter_by(id=invite_id, owner_id=current_user_id, status='pending').first()
        if not invitation:
            return jsonify({'error': 'Invitation not found'}), 404
            
        db.session.delete(invitation)
        db.session.commit()
        
        return jsonify({'message': 'Invitation cancelled'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
