from app import create_app
from models import db
from sqlalchemy import text

app = create_app()

with app.app_context():
    try:
        # Check all column names in users table using information_schema
        result = db.session.execute(text("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'users'
        """))
        columns = [row[0] for row in result]
        print(f"Columns in 'users' table: {columns}")
        
        # Check if is_admin is in columns
        if 'is_admin' in columns:
            print("is_admin column FOUND in schema.")
        else:
            print("is_admin column NOT FOUND in schema.")
            
    except Exception as e:
        print(f"Error: {e}")
