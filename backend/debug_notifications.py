import sys
import os

# Add the current directory to sys.path so we can import from backend
sys.path.append(os.getcwd())

from app import create_app
from models import db, User, Subscription, NotificationLog
from datetime import datetime

import logging
logging.getLogger('sqlalchemy.engine').setLevel(logging.WARNING)

app = create_app()

with app.app_context():
    user = User.query.filter_by(email='iptv365.store@gmail.com').first()
    if not user:
        print("User not found")
    else:
        print(f"User: {user.email}, Tier: {user.effective_tier}")
        subs = Subscription.query.filter_by(user_id=user.id).all()
        print(f"Found {len(subs)} subscriptions")
        today = datetime.utcnow().date()
        print(f"Today is: {today}")
        for sub in subs:
            days_until = (sub.next_billing_date - today).days
            print(f"Sub: {sub.service_name} | Next: {sub.next_billing_date} | Days Until: {days_until} | Rem: {sub.reminder_days} | Enabled: {sub.notification_enabled} | Status: {sub.status}")
            
            logs = NotificationLog.query.filter_by(subscription_id=sub.id).all()
            if logs:
                print(f"  Logs: {[(l.notification_type, l.sent_at.date()) for l in logs]}")
            print("-" * 20)

        # Try to trigger the check manually
        from services.notifications import check_and_send_reminders
        print("\nTriggering check_and_send_reminders manual run...")
        sent = check_and_send_reminders()
        print(f"Manual run sent {sent} notifications")
