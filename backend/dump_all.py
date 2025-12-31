import sys
import os
sys.path.append(os.getcwd())
from app import create_app
from models import db, User, Subscription
app = create_app()
with app.app_context():
    print("USERS:")
    for u in User.query.all():
        print(f"ID: {u.id} | Email: {u.email} | Tier: {u.tier}")
    print("\nSUBSCRIPTIONS:")
    for s in Subscription.query.all():
        print(f"ID: {s.id} | User: {s.user_id} | Name: {s.service_name} | Next: {s.next_billing_date}")
