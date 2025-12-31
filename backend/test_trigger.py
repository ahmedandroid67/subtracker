import sys
import os
sys.path.append(os.getcwd())
from app import create_app
from models import db, User, Subscription
from datetime import datetime
app = create_app()
with app.app_context():
    user = User.query.filter_by(email='iptv365.store@gmail.com').first()
    if user:
        # Create a sub due today
        sub = Subscription(
            user_id=user.id,
            service_name='TEST_DUE_TODAY',
            cost=9.99,
            currency='USD',
            next_billing_date=datetime.utcnow().date(),
            reminder_days=3,
            notification_enabled=True,
            status='active'
        )
        db.session.add(sub)
        db.session.commit()
        print(f"Created test sub with ID: {sub.id}")
        
        from services.notifications import check_and_send_reminders
        print("Running check_and_send_reminders...")
        sent = check_and_send_reminders()
        print(f"Sent {sent} reminders")
    else:
        print("User not found")
