import sys
import os
sys.path.append(os.getcwd())
from app import create_app
from models import db, User, Subscription, NotificationLog
app = create_app()
with app.app_context():
    user = User.query.filter_by(email='iptv365.store@gmail.com').first()
    if user:
        subs = Subscription.query.filter_by(user_id=user.id).all()
        found_any = False
        for s in subs:
            logs = NotificationLog.query.filter_by(subscription_id=s.id).all()
            for l in logs:
                found_any = True
                print(f"Sub: {s.service_name} | Type: {l.notification_type} | Sent: {l.sent_at}")
        if not found_any:
            print("No notification logs found for this user.")
    else:
        print("User not found")
