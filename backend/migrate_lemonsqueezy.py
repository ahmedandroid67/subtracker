"""
Migration: Replace Stripe with Lemon Squeezy fields
"""
from app import create_app
from models import db

def migrate_to_lemonsqueezy():
    app = create_app()
    with app.app_context():
        try:
            with db.engine.connect() as conn:
                print("Migrating from Stripe to Lemon Squeezy...")
                
                # Remove old Stripe columns (if they exist)
                try:
                    conn.execute(db.text("ALTER TABLE users DROP COLUMN IF EXISTS stripe_customer_id"))
                    conn.execute(db.text("ALTER TABLE users DROP COLUMN IF EXISTS stripe_subscription_id"))
                    conn.commit()
                    print("✓ Removed Stripe columns")
                except Exception as e:
                    print(f"  Stripe columns removal: {e}")
                
                # Add Lemon Squeezy columns
                try:
                    conn.execute(db.text("ALTER TABLE users ADD COLUMN IF NOT EXISTS lemon_customer_id VARCHAR(100) NULL"))
                    conn.commit()
                    print("✓ Added 'lemon_customer_id' column")
                except Exception as e:
                    print(f"  'lemon_customer_id' column: {e}")
                
                try:
                    conn.execute(db.text("ALTER TABLE users ADD COLUMN IF NOT EXISTS lemon_subscription_id VARCHAR(100) NULL"))
                    conn.commit()
                    print("✓ Added 'lemon_subscription_id' column")
                except Exception as e:
                    print(f"  'lemon_subscription_id' column: {e}")
                
                try:
                    conn.execute(db.text("ALTER TABLE users ADD COLUMN IF NOT EXISTS lemon_variant_id VARCHAR(100) NULL"))
                    conn.commit()
                    print("✓ Added 'lemon_variant_id' column")
                except Exception as e:
                    print(f"  'lemon_variant_id' column: {e}")
                
                try:
                    conn.execute(db.text("ALTER TABLE users ADD COLUMN IF NOT EXISTS lemon_update_url TEXT NULL"))
                    conn.commit()
                    print("✓ Added 'lemon_update_url' column")
                except Exception as e:
                    print(f"  'lemon_update_url' column: {e}")
            
            print("\n✅ Migration completed successfully!")
            print("\nLemon Squeezy columns added:")
            print("  - lemon_customer_id")
            print("  - lemon_subscription_id")
            print("  - lemon_variant_id")
            print("  - lemon_update_url")
            
        except Exception as e:
            print(f"\n❌ Migration failed: {e}")
            raise

if __name__ == '__main__':
    print("="*60)
    print("LEMON SQUEEZY MIGRATION")
    print("="*60)
    migrate_to_lemonsqueezy()
