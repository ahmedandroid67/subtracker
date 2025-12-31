"""
Migration script to enforce USD currency for all BASIC tier users
"""
from app import create_app
from models import db, User

def reset_basic_users_to_usd():
    app = create_app()
    with app.app_context():
        try:
            # Find all users who should be restricted to USD
            # This includes: BASIC tier, NULL tier, and users whose trial has expired
            all_users = User.query.all()
            
            users_to_update = []
            for user in all_users:
                # Check effective tier (handles trial logic)
                if user.effective_tier == 'BASIC' and user.home_currency != 'USD':
                    users_to_update.append(user)
            
            print(f"Found {len(users_to_update)} BASIC tier users with non-USD currency")
            
            for user in users_to_update:
                print(f"  - Resetting {user.email} from {user.home_currency} to USD (tier: {user.tier}, effective: {user.effective_tier})")
                user.home_currency = 'USD'
            
            db.session.commit()
            print(f"\n✅ Successfully reset {len(users_to_update)} BASIC tier users to USD")
            
        except Exception as e:
            db.session.rollback()
            print(f"\n❌ Migration failed: {e}")
            raise

if __name__ == '__main__':
    print("="*60)
    print("BASIC TIER USD CURRENCY ENFORCEMENT")
    print("="*60)
    reset_basic_users_to_usd()
