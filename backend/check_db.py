from app import app, db
from sqlalchemy import text

with app.app_context():
    try:
        result = db.session.execute(text("SELECT is_admin FROM users LIMIT 1"))
        print("Column is_admin exists.")
    except Exception as e:
        print(f"Error: {e}")
