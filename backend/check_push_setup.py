from app import create_app
from models import db
from sqlalchemy import inspect
from config import Config

app = create_app()

with app.app_context():
    print("Checking VAPID Keys...")
    print(f"VAPID_PUBLIC_KEY: {'[SET]' if Config.VAPID_PUBLIC_KEY else '[MISSING]'}")
    print(f"VAPID_PRIVATE_KEY: {'[SET]' if Config.VAPID_PRIVATE_KEY else '[MISSING]'}")
    
    print("\nChecking database tables...")
    inspector = inspect(db.engine)
    tables = inspector.get_table_names()
    print(f"Tables in database: {tables}")
    
    if 'push_subscriptions' in tables:
        print("'push_subscriptions' table exists.")
    else:
        print("'push_subscriptions' table MISSING.")
