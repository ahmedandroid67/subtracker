from flask_mail import Message, Mail
from models import db, Subscription, NotificationLog, User
from datetime import datetime, timedelta
from config import Config

mail = Mail()

def send_verification_email(user, token):
    """Send email verification link to new user"""
    try:
        verify_url = f"{Config.FRONTEND_URL}/verify-email?token={token}"
        
        subject = "Welcome to SubTracker - Verify Your Email"
        
        body = f"""
Hello {user.name or 'there'},

Welcome to SubTracker! Please verify your email address to get started.

Click the link below to verify:
{verify_url}

If you didn't create an account, you can safely ignore this email.

Best regards,
SubTracker Team
        """
        
        html = f"""
<!DOCTYPE html>
<html>
<head>
    <style>
        .button {{
            display: inline-block;
            background: #6366f1;
            color: white;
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
            <a href="{verify_url}" class="button" style="color: white !important;">Verify Email Address</a>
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
        
        msg = Message(
            subject=subject,
            recipients=[user.email],
            body=body,
            html=html
        )
        
        mail.send(msg)
        return True
    except Exception as e:
        print(f"Error sending verification email: {e}")
        return False

def send_renewal_reminder(subscription, user):
    """Send email reminder for upcoming subscription renewal"""
    try:
        # Calculate days until renewal
        days_until = (subscription.next_billing_date - datetime.utcnow().date()).days
        
        subject = f"⏰ Reminder: {subscription.service_name} renewal in {days_until} day{'s' if days_until != 1 else ''}"
        
        # Create email body
        body = f"""
Hello {user.name or 'there'},

This is a friendly reminder that your {subscription.service_name} subscription is coming up for renewal.

Subscription Details:
- Service: {subscription.logo} {subscription.service_name}
- Amount: {subscription.cost} {subscription.currency}
- Renewal Date: {subscription.next_billing_date.strftime('%B %d, %Y')}
- Days Until Renewal: {days_until}

{'🎁 This is a FREE TRIAL that will convert to a paid subscription!' if subscription.is_trial else ''}

Manage your subscription at: [Your App URL]

Best regards,
SubTracker Team
        """
        
        # Create HTML version
        html = f"""
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }}
        .header {{
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px 10px 0 0;
            text-align: center;
        }}
        .content {{
            background: #f9fafb;
            padding: 30px;
            border-radius: 0 0 10px 10px;
        }}
        .service-icon {{
            font-size: 48px;
            margin: 10px 0;
        }}
        .details {{
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }}
        .detail-row {{
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #e5e7eb;
        }}
        .detail-row:last-child {{
            border-bottom: none;
        }}
        .detail-label {{
            font-weight: 600;
            color: #6b7280;
        }}
        .detail-value {{
            color: #111827;
        }}
        .trial-badge {{
            background: #fef3c7;
            color: #92400e;
            padding: 10px 20px;
            border-radius: 6px;
            text-align: center;
            font-weight: 600;
            margin: 20px 0;
        }}
        .cta-button {{
            display: inline-block;
            background: #6366f1;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
        }}
        .footer {{
            text-align: center;
            color: #6b7280;
            font-size: 14px;
            margin-top: 30px;
        }}
    </style>
</head>
<body>
    <div class="header">
        <h1>⏰ Subscription Renewal Reminder</h1>
        <div class="service-icon">{subscription.logo}</div>
    </div>
    <div class="content">
        <p>Hello {user.name or 'there'},</p>
        <p>This is a friendly reminder that your <strong>{subscription.service_name}</strong> subscription is coming up for renewal.</p>
        
        <div class="details">
            <div class="detail-row">
                <span class="detail-label">Service:</span>
                <span class="detail-value">{subscription.logo} {subscription.service_name}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Amount:</span>
                <span class="detail-value">{subscription.cost} {subscription.currency}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Renewal Date:</span>
                <span class="detail-value">{subscription.next_billing_date.strftime('%B %d, %Y')}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Days Until Renewal:</span>
                <span class="detail-value">{days_until}</span>
            </div>
        </div>
        
        {'<div class="trial-badge">🎁 This is a FREE TRIAL that will convert to a paid subscription!</div>' if subscription.is_trial else ''}
        
        <p style="text-align: center;">
            <a href="#" class="cta-button">Manage Subscription</a>
        </p>
        
        <div class="footer">
            <p>You're receiving this email because you enabled notifications for this subscription.</p>
            <p>SubTracker - Never miss a renewal again</p>
        </div>
    </div>
</body>
</html>
        """
        
        # Create message
        msg = Message(
            subject=subject,
            recipients=[user.email],
            body=body,
            html=html
        )
        
        # Send email
        mail.send(msg)
        
        # Log the notification
        log = NotificationLog(
            subscription_id=subscription.id,
            notification_type='renewal_reminder',
            delivered=True
        )
        db.session.add(log)
        db.session.commit()
        
        print(f"Sent renewal reminder for {subscription.service_name} to {user.email}")
        return True
        
    except Exception as e:
        print(f"Error sending email: {e}")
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
                
                # Only send if we haven't sent one in the last 24 hours
                should_send = True
                if existing_log:
                    time_since_last = datetime.utcnow() - existing_log.sent_at
                    if time_since_last < timedelta(hours=24):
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
