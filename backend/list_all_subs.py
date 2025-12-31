import sys
import os
sys.path.append(os.getcwd())
from app import create_app
from models import db, User, Subscription
app = create_app()
with app.app_context():
    for sub in Subscription.query.all():
        user = User.query.get(sub.user_id)
        print(f"User: {user.email if user else 'N/A'} | Sub: {sub.service_name} | Next: {sub.next_billing_date} | Status: {sub.status}")
