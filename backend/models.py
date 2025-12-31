from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import uuid

db = SQLAlchemy()

class User(db.Model):
    """User model for authentication and profile"""
    __tablename__ = 'users'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    name = db.Column(db.String(255))
    home_currency = db.Column(db.String(3), default='USD')
    is_admin = db.Column(db.Boolean, default=False)
    is_blocked = db.Column(db.Boolean, default=False)
    
    # Verification Fields
    is_verified = db.Column(db.Boolean, default=False)
    verification_token = db.Column(db.String(64), nullable=True)
    
    # Password Reset Fields
    reset_token = db.Column(db.String(64), nullable=True)
    reset_token_expiry = db.Column(db.DateTime, nullable=True)
    
    # SMS Notification Fields
    phone_number = db.Column(db.String(20))  # E.164 format: +1234567890
    phone_verified = db.Column(db.Boolean, default=False)
    sms_enabled = db.Column(db.Boolean, default=False)
    sms_reminder_days = db.Column(db.Integer, default=1)  # Default: text 1 day before
    
    # App Preferences
    default_view = db.Column(db.String(20), default='Grid') # 'Grid' or 'List'
    date_format = db.Column(db.String(20), default='DD/MM/YYYY')
    
    # Subscription Tier & Trial Fields
    tier = db.Column(db.String(20), default='PRO')  # 'BASIC', 'PRO', 'FAMILY'
    trial_ends_at = db.Column(db.DateTime, nullable=True)  # When trial expires
    downgrade_warning_sent = db.Column(db.Boolean, default=False)  # Email sent before downgrade
    
    
    # Lemon Squeezy Integration
    lemon_customer_id = db.Column(db.String(100), nullable=True)
    lemon_subscription_id = db.Column(db.String(100), nullable=True)
    lemon_variant_id = db.Column(db.String(100), nullable=True)
    lemon_update_url = db.Column(db.Text, nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Family Plan
    family_owner_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=True)
    family_owner = db.relationship('User', remote_side=[id], backref='family_members')
    
    # Relationships
    subscriptions = db.relationship('Subscription', backref='user', lazy=True, cascade='all, delete-orphan')
    payment_methods = db.relationship('PaymentMethod', backref='user', lazy=True, cascade='all, delete-orphan')
    categories = db.relationship('Category', backref='user', lazy=True, cascade='all, delete-orphan')
    
    @property
    def is_trial_active(self):
        """Check if user is currently in trial period"""
        if self.trial_ends_at is None:
            return False
        return datetime.utcnow() < self.trial_ends_at
    
    @property
    def effective_tier(self):
        """Get the user's effective tier (considers trial and family status)"""
        # 1. Admin always gets highest
        if self.is_admin:
            return 'FAMILY'
            
        # 2. Paid tiers take precedence
        if self.tier in ['PRO', 'FAMILY']:
            return self.tier
            
        # 3. Active trials
        if self.is_trial_active:
            return 'PRO'
            
        # 4. Check if user is part of a family plan
        if self.family_owner:
            if self.family_owner.tier == 'FAMILY':
                return 'PRO' # Family members get PRO features
                
        return self.tier
    
    def to_dict(self):
        """Convert user to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'email': self.email,
            'name': self.name,
            'home_currency': self.home_currency,
            'is_admin': self.is_admin,
            'is_blocked': self.is_blocked,
            'is_verified': self.is_verified,
            'phone_number': self.phone_number,
            'phone_verified': self.phone_verified,
            'sms_enabled': self.sms_enabled,
            'sms_reminder_days': self.sms_reminder_days,
            'default_view': self.default_view,
            'date_format': self.date_format,
            'tier': self.tier,
            'family_owner_id': self.family_owner_id,
            'trial_ends_at': self.trial_ends_at.isoformat() if self.trial_ends_at else None,
            'is_trial_active': self.is_trial_active,
            'effective_tier': self.effective_tier,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Category(db.Model):
    """User-defined category for subscriptions"""
    __tablename__ = 'categories'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    icon = db.Column(db.String(10), default='📁')
    color = db.Column(db.String(7), default='#6366f1')
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.name,
            'icon': self.icon,
            'color': self.color,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class FamilyInvitation(db.Model):
    """Stores pending invites sent by a Family plan owner"""
    __tablename__ = 'family_invitations'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    owner_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    email = db.Column(db.String(255), nullable=False)
    token = db.Column(db.String(64), unique=True, nullable=False)
    status = db.Column(db.String(20), default='pending') # pending, accepted, expired
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'owner_id': self.owner_id,
            'email': self.email,
            'status': self.status,
            'created_at': self.created_at.isoformat()
        }


class PaymentMethod(db.Model):
    """Payment method (Card) model"""
    __tablename__ = 'payment_methods'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    
    name = db.Column(db.String(255), nullable=False) # e.g. "Main Visa", "Business Amex"
    last4 = db.Column(db.String(4), nullable=False)
    brand = db.Column(db.String(50)) # e.g. "visa", "mastercard"
    expiry_month = db.Column(db.Integer, nullable=False)
    expiry_year = db.Column(db.Integer, nullable=False)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    subscriptions = db.relationship('Subscription', backref='payment_method', lazy=True)
    
    def is_expiring_soon(self):
        """Check if card expires in the next 30 days"""
        today = datetime.utcnow().date()
        # Card expires at the end of the expiry month
        if self.expiry_month == 12:
            expiry_date = datetime(self.expiry_year + 1, 1, 1).date()
        else:
            expiry_date = datetime(self.expiry_year, self.expiry_month + 1, 1).date()
        
        diff = (expiry_date - today).days
        return 0 <= diff <= 30

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'last4': self.last4,
            'brand': self.brand,
            'expiry_month': self.expiry_month,
            'expiry_year': self.expiry_year,
            'is_expiring_soon': self.is_expiring_soon(),
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Subscription(db.Model):
    """Subscription model for tracking user subscriptions"""
    __tablename__ = 'subscriptions'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    payment_method_id = db.Column(db.String(36), db.ForeignKey('payment_methods.id', ondelete='SET NULL'), nullable=True)
    
    # Basic Info
    service_name = db.Column(db.String(255), nullable=False)
    logo = db.Column(db.String(10), default='📦')
    color = db.Column(db.String(7), default='#6366f1')
    category = db.Column(db.String(100))
    
    # Pricing
    cost = db.Column(db.Numeric(10, 2), nullable=False)
    currency = db.Column(db.String(3), default='USD')
    
    # Billing
    billing_cycle = db.Column(db.String(20), default='Monthly')
    billing_cycle_value = db.Column(db.Integer, default=1)
    
    # Dates
    start_date = db.Column(db.Date, default=datetime.utcnow().date)
    next_billing_date = db.Column(db.Date, nullable=False)
    trial_end_date = db.Column(db.Date)
    last_payment_date = db.Column(db.Date)
    
    # Settings
    reminder_days = db.Column(db.Integer, default=3)
    notification_enabled = db.Column(db.Boolean, default=True)
    is_trial = db.Column(db.Boolean, default=False)
    is_shared = db.Column(db.Boolean, default=False)
    shared_with_count = db.Column(db.Integer)
    my_share_percentage = db.Column(db.Numeric(5, 2), default=100.00)
    
    # Status
    status = db.Column(db.String(20), default='active')
    notes = db.Column(db.Text)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    notification_logs = db.relationship('NotificationLog', backref='subscription', lazy=True, cascade='all, delete-orphan')
    
    # Indexes
    __table_args__ = (
        db.Index('idx_user_subscriptions', 'user_id', 'status'),
        db.Index('idx_next_billing', 'next_billing_date'),
    )
    
    def to_dict(self):
        """Convert subscription to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'payment_method_id': self.payment_method_id,
            'service_name': self.service_name,
            'logo': self.logo,
            'color': self.color,
            'category': self.category,
            'cost': float(self.cost) if self.cost else 0,
            'currency': self.currency,
            'billing_cycle': self.billing_cycle,
            'billing_cycle_value': self.billing_cycle_value,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'next_billing_date': self.next_billing_date.isoformat() if self.next_billing_date else None,
            'trial_end_date': self.trial_end_date.isoformat() if self.trial_end_date else None,
            'last_payment_date': self.last_payment_date.isoformat() if self.last_payment_date else None,
            'reminder_days': self.reminder_days,
            'notification_enabled': self.notification_enabled,
            'is_trial': self.is_trial,
            'is_shared': self.is_shared,
            'shared_with_count': self.shared_with_count,
            'my_share_percentage': float(self.my_share_percentage) if self.my_share_percentage else 100.00,
            'status': self.status,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class NotificationLog(db.Model):
    """Log of sent notifications"""
    __tablename__ = 'notification_logs'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    subscription_id = db.Column(db.String(36), db.ForeignKey('subscriptions.id', ondelete='CASCADE'), nullable=False)
    notification_type = db.Column(db.String(50))
    sent_at = db.Column(db.DateTime, default=datetime.utcnow)
    delivered = db.Column(db.Boolean, default=False)
    
    def to_dict(self):
        """Convert notification log to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'subscription_id': self.subscription_id,
            'notification_type': self.notification_type,
            'sent_at': self.sent_at.isoformat() if self.sent_at else None,
            'delivered': self.delivered
        }


class PushSubscription(db.Model):
    """Model for storing browser push notification subscriptions"""
    __tablename__ = 'push_subscriptions'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    
    endpoint = db.Column(db.Text, nullable=False)
    p256dh = db.Column(db.String(255), nullable=False)
    auth = db.Column(db.String(255), nullable=False)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    user_ref = db.relationship('User', backref=db.backref('push_subscriptions', lazy=True, cascade='all, delete-orphan'))

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'endpoint': self.endpoint,
            'p256dh': self.p256dh,
            'auth': self.auth,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
