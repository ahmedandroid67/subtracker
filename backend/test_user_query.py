from app import create_app
from models import User, db

app = create_app()

with app.app_context():
    try:
        user = User.query.first()
        if user:
            print(f"User email: {user.email}, is_admin: {user.is_admin}")
        else:
            print("No users in database.")
    except Exception as e:
        print(f"Error querying User model: {e}")
