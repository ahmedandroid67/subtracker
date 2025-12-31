import sys
import os
sys.path.append(os.getcwd())
from app import create_app
from models import db, User, Subscription
app = create_app()
with app.app_context():
    user = User.query.filter_by(email='iptv365.store@gmail.com').first()
    if user:
        subs = Subscription.query.filter_by(user_id=user.id).order_by(Subscription.created_at.desc()).all()
        for s in subs:
            print(f"Name: {s.service_name} | Created: {s.created_at} | Next: {s.next_billing_date}")
    else:
        print("User not found")
