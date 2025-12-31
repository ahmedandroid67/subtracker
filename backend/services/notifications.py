import os
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail as SG_Mail, Email, To, Content
from models import db, Subscription, NotificationLog, User
from datetime import datetime, timedelta
from config import Config

import threading

def send_email_async(app, message):
    with app.app_context():
        try:
            sg = SendGridAPIClient(Config.SENDGRID_API_KEY)
            response = sg.send(message)
            print(f"SendGrid response status: {response.status_code}")
            if response.status_code >= 300:
                print(f"SendGrid error body: {response.body}")
        except Exception as e:
            print(f"CRITICAL: SendGrid exception: {str(e)}")
            if hasattr(e, 'body'):
                print(f"SendGrid error body: {e.body}")

def send_email(subject, recipient_email, html_content):
    """Universal helper to send email via SendGrid (Asynchronous)"""
    if not Config.SENDGRID_API_KEY:
        print(f"CRITICAL: SENDGRID_API_KEY is not configured in .env. Cannot send email to {recipient_email}")
        return False
        
    try:
        message = SG_Mail(
            from_email=(Config.FROM_EMAIL, Config.FROM_NAME),
            to_emails=recipient_email,
            subject=subject,
            html_content=html_content
        )
        
        # Get the current app instance from the context
        from flask import current_app
        app = current_app._get_current_object()
        
        # Send in a background thread to avoid blocking the request
        thread = threading.Thread(target=send_email_async, args=(app, message))
        thread.start()
        return True
            
    except Exception as e:
        print(f"Error initializing SendGrid thread: {e}")
        return False

def send_verification_email(user, token):
    """Send email verification link to new user"""
    verify_url = f"{Config.FRONTEND_URL}/verify-email?token={token}"
    
    subject = "Welcome to SubTracker - Verify Your Email"
    
    html = f"""
<!DOCTYPE html>
<html>
<head>
    <style>
        .button {{
            display: inline-block;
            background: #6366f1;
            color: white !important;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
        }}
    </style>
</head>
<body style="font-family: sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #6366f1;">Verify Your Email</h1>
        <p>Hello {user.name or 'there'},</p>
        <p>Welcome to SubTracker! Please verify your email address to start tracking your subscriptions.</p>
        <p style="text-align: center; margin: 30px 0;">
            <a href="{verify_url}" class="button">Verify Email Address</a>
        </p>
        <p>Or copy and paste this link: <br> {verify_url}</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="font-size: 12px; color: #777; text-align: center;">
            SubTracker - Manage your subscriptions with ease.
        </p>
    </div>
</body>
</html>
    """
    
    return send_email(subject, user.email, html)

def send_admin_new_user_notification(user):
    """Notify superadmin about new user registration"""
    admin_email = "k.ahmed.lara@gmail.com"
    subject = f"🔔 New Registration: {user.email}"
    
    html = f"""
    <div style="font-family: sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6366f1;">New User Joined SubTracker! 🎉</h2>
        <div style="background: #f9fafb; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb;">
            <p><strong>Name:</strong> {user.name or 'Not provided'}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Currency:</strong> {user.home_currency}</p>
            <p><strong>Registered At:</strong> {user.created_at.strftime('%B %d, %Y at %I:%M %p')}</p>
        </div>
        <p style="margin-top: 20px; font-size: 12px; color: #777;">
            This is an automated notification for the superadmin.
        </p>
    </div>
    """
    
    return send_email(subject, admin_email, html)

def send_password_reset_email(user, token):
    """Send password reset link to user"""
    reset_url = f"{Config.FRONTEND_URL}/login?reset_token={token}"
    
    subject = "Reset Your SubTracker Password"
    
    html = f"""
<!DOCTYPE html>
<html>
<head>
    <style>
        .button {{
            display: inline-block;
            background: #6366f1;
            color: white !important;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
        }}
    </style>
</head>
<body style="font-family: sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #6366f1;">Reset Your Password</h1>
        <p>Hello {user.name or 'there'},</p>
        <p>We received a request to reset your password. Click the button below to choose a new one:</p>
        <p style="text-align: center; margin: 30px 0;">
            <a href="{reset_url}" class="button">Reset Password</a>
        </p>
        <p>This link will expire in 1 hour.</p>
        <p>Or copy and paste this link: <br> {reset_url}</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="font-size: 12px; color: #777; text-align: center;">
            If you didn't request a password reset, you can safely ignore this email.
        </p>
    </div>
</body>
</html>
    """
    
    return send_email(subject, user.email, html)

def send_renewal_reminder(subscription, user):
    """Send email reminder for upcoming subscription renewal"""
    try:
        # Calculate days until renewal
        days_until = (subscription.next_billing_date - datetime.utcnow().date()).days
        
        subject = f"⏰ Reminder: {subscription.service_name} renewal in {days_until} day{'s' if days_until != 1 else ''}"
        
        # Create HTML version
        html = f"""
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{ font-family: sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }}
        .content {{ background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }}
        .details {{ background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e5e7eb; }}
        .detail-row {{ display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }}
        .detail-label {{ font-weight: 600; color: #6b7280; }}
        .cta-button {{ display: inline-block; background: #6366f1; color: white !important; padding: 12px 30px; text-decoration: none; border-radius: 6px; }}
    </style>
</head>
<body>
    <div class="header">
        <h1>⏰ Renewal Reminder</h1>
        <div style="font-size: 40px;">{subscription.logo}</div>
    </div>
    <div class="content">
        <p>Hello {user.name or 'there'},</p>
        <p>Your <strong>{subscription.service_name}</strong> subscription is renewing soon.</p>
        
        <div class="details">
            <div class="detail-row">
                <span class="detail-label">Amount:</span>
                <span>{subscription.cost} {subscription.currency}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Date:</span>
                <span>{subscription.next_billing_date.strftime('%B %d, %Y')}</span>
            </div>
        </div>
        
        <p style="text-align: center;">
            <a href="{Config.FRONTEND_URL}/dashboard" class="cta-button">Manage Subscriptions</a>
        </p>
    </div>
</body>
</html>
        """
        
        if send_email(subject, user.email, html):
            # Log the notification
            log = NotificationLog(
                subscription_id=subscription.id,
                notification_type='renewal_reminder',
                delivered=True
            )
            db.session.add(log)
            db.session.commit()
            return True
        else:
            # Log failed delivery
            log = NotificationLog(
                subscription_id=subscription.id,
                notification_type='renewal_reminder',
                delivered=False
            )
            db.session.add(log)
            db.session.commit()
            return False
        
    except Exception as e:
        print(f"Error in send_renewal_reminder: {e}")
        # Log failed notification
        try:
            log = NotificationLog(
                subscription_id=subscription.id,
                notification_type='renewal_reminder',
                delivered=False
            )
            db.session.add(log)
            db.session.commit()
        except:
            pass
        return False


def check_and_send_reminders():
    """Check for subscriptions that need reminders and send them"""
    try:
        today = datetime.utcnow().date()
        
        # Get all active subscriptions with notifications enabled
        subscriptions = Subscription.query.filter_by(
            status='active',
            notification_enabled=True
        ).all()
        
        sent_count = 0
        
        for sub in subscriptions:
            # Calculate days until renewal
            days_until = (sub.next_billing_date - today).days
            
            # Check if we should send a reminder
            if days_until <= sub.reminder_days and days_until >= 0:
                # Check if we already sent a notification for this billing date
                existing_log = NotificationLog.query.filter_by(
                    subscription_id=sub.id,
                    notification_type='renewal_reminder'
                ).order_by(NotificationLog.sent_at.desc()).first()
                
                # Only send if we haven't sent one in the last 23 hours
                # (Using 23h to be safe with the daily scheduler timing)
                should_send = True
                if existing_log:
                    time_since_last = datetime.utcnow() - existing_log.sent_at
                    if time_since_last < timedelta(hours=23):
                        should_send = False
                
                if should_send:
                    # Get user
                    user = User.query.get(sub.user_id)
                    if user:
                        if send_renewal_reminder(sub, user):
                            sent_count += 1
        
        print(f"Sent {sent_count} renewal reminders")
        return sent_count
        
    except Exception as e:
        print(f"Error checking reminders: {e}")
        return 0


def send_family_invitation_email(owner, invite_email, token):
    """Send family plan invitation email"""
    invite_url = f"{Config.FRONTEND_URL}/join-family?token={token}"
    
    subject = f"👨‍👩‍👧‍👦 You're invited to join {owner.name or owner.email}'s Family Plan"
    
    html = f"""
<!DOCTYPE html>
<html>
<head>
    <style>
        .button {{
            display: inline-block;
            background: #6366f1;
            color: white !important;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
        }}
    </style>
</head>
<body style="font-family: sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #6366f1;">Family Plan Invitation</h1>
        <p>Hello!</p>
        <p><strong>{owner.name or owner.email}</strong> has invited you to join their Family Plan on <strong>SubTracker</strong>.</p>
        <p>By joining, you will get access to all <strong>PRO features</strong> for free!</p>
        <p style="text-align: center; margin: 30px 0;">
            <a href="{invite_url}" class="button">Accept Invitation</a>
        </p>
        <p>Or copy and paste this link: <br> {invite_url}</p>
        <p style="font-size: 14px; color: #666;">Note: You will need a SubTracker account to accept this invitation. If you don't have one, you'll be asked to sign up first.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="font-size: 12px; color: #777; text-align: center;">
            SubTracker - Manage your subscriptions with ease.
        </p>
    </div>
</body>
</html>
    """
    
    return send_email(subject, invite_email, html)
