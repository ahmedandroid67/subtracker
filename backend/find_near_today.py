import sys
import os
sys.path.append(os.getcwd())
from app import create_app
from models import db, User, Subscription
from datetime import datetime, date
app = create_app()
with app.app_context():
    target_date = date(2025, 12, 31)
    subs = Subscription.query.all()
    print(f"Total subs in DB: {len(subs)}")
    for s in subs:
        if s.next_billing_date and s.next_billing_date >= date(2025, 12, 29):
            user = User.query.get(s.user_id)
            print(f"User: {user.email if user else 'N/A'} | Sub: {s.service_name} | Next: {s.next_billing_date}")
