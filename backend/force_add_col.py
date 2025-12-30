from app import create_app
from models import db
from sqlalchemy import text

app = create_app()

with app.app_context():
    try:
        # Check if table exists
        db.session.execute(text("SELECT 1 FROM users LIMIT 1"))
        print("Table 'users' exists.")
        
        # Try to add column manually
        db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE"))
        db.session.commit()
        print("Column 'is_admin' added successfully (or already existed).")
    except Exception as e:
        db.session.rollback()
        print(f"Error during manual ALTER: {e}")
