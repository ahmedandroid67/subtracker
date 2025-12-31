"""
Database migration script for new subscription tier fields
Run this after updating models.py
"""
from app import create_app
from models import db

def run_migration():
    app = create_app()
    with app.app_context():
        try:
            # Add new columns to users table
            with db.engine.connect() as conn:
                print("Adding tier management columns...")
                
                # Add tier column (BASIC, PRO, FAMILY)
                try:
                    conn.execute(db.text(
                        "ALTER TABLE users ADD COLUMN tier VARCHAR(20) DEFAULT 'BASIC'"
                    ))
                    conn.commit()
                    print("✓ Added 'tier' column")
                except Exception as e:
                    print(f"  'tier' column might already exist: {e}")
                
                # Add trial_ends_at column
                try:
                    conn.execute(db.text(
                        "ALTER TABLE users ADD COLUMN trial_ends_at TIMESTAMP NULL"
                    ))
                    conn.commit()
                    print("✓ Added 'trial_ends_at' column")
                except Exception as e:
                    print(f"  'trial_ends_at' column might already exist: {e}")
                
                # Add downgrade_warning_sent column
                try:
                    conn.execute(db.text(
                        "ALTER TABLE users ADD COLUMN downgrade_warning_sent BOOLEAN DEFAULT FALSE"
                    ))
                    conn.commit()
                    print("✓ Added 'downgrade_warning_sent' column")
                except Exception as e:
                    print(f"  'downgrade_warning_sent' column might already exist: {e}")
                
                # Add Stripe integration columns
                try:
                    conn.execute(db.text(
                        "ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR(100) NULL"
                    ))
                    conn.commit()
                    print("✓ Added 'stripe_customer_id' column")
                except Exception as e:
                    print(f"  'stripe_customer_id' column might already exist: {e}")
                    
                try:
                    conn.execute(db.text(
                        "ALTER TABLE users ADD COLUMN stripe_subscription_id VARCHAR(100) NULL"
                    ))
                    conn.commit()
                    print("✓ Added 'stripe_subscription_id' column")
                except Exception as e:
                    print(f"  'stripe_subscription_id' column might already exist: {e}")
            
            print("\n✅ Migration completed successfully!")
            print("\nNOTE: All existing users are now on BASIC tier by default.")
            print("New registrations will get a 14-day PRO trial automatically.")
            
        except Exception as e:
            print(f"\n❌ Migration failed: {e}")
            raise

if __name__ == '__main__':
    print("="*50)
    print("TIER MANAGEMENT MIGRATION")
    print("="*50)
    run_migration()
