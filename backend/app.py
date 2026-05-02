import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from config import Config
from models import db
from flask_migrate import Migrate
from services.scheduler import start_scheduler

limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[],
    storage_uri="memory://",
)

def create_app():
    """Create and configure the Flask application"""
    app = Flask(__name__)
    app.config.from_object(Config)
    app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
        'pool_recycle': 280,
        'pool_pre_ping': True,
    }
    
    # Initialize extensions
    db.init_app(app)
    Migrate(app, db)
    CORS(app, origins="*", supports_credentials=False)
    JWTManager(app)
    limiter.init_app(app)
    
    from models import User
    
    # Register blueprints
    from routes.auth import auth_bp
    from routes.subscriptions import subscriptions_bp
    from routes.analytics import analytics_bp
    from routes.sms import sms_bp
    from routes.payment_methods import payment_methods_bp
    from routes.notifications import notifications_bp
    from routes.admin import admin_bp
    from routes.categories import categories_bp
    from routes.lemonsqueezy import lemonsqueezy_bp
    from routes.export import export_bp
    from routes.family import family_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(subscriptions_bp, url_prefix='/api/subscriptions')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(sms_bp, url_prefix='/api/sms')
    app.register_blueprint(payment_methods_bp, url_prefix='/api/payment-methods')
    app.register_blueprint(notifications_bp, url_prefix='/api/notifications')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(categories_bp, url_prefix='/api/categories')
    app.register_blueprint(lemonsqueezy_bp, url_prefix='/api')
    app.register_blueprint(export_bp, url_prefix='/api')
    app.register_blueprint(family_bp, url_prefix='/api')
    
    # Create database tables and handle migrations
    try:
        with app.app_context():
            from sqlalchemy import text
            print("Attempting to initialize database...")
            db.create_all()
            
            # Manual migrations (Safe adds only)
            try:
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE"))
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS default_view VARCHAR(20) DEFAULT 'Grid'"))
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS date_format VARCHAR(20) DEFAULT 'DD/MM/YYYY'"))
                
                # Lemon Squeezy columns
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS lemon_customer_id VARCHAR(100) NULL"))
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS lemon_subscription_id VARCHAR(100) NULL"))
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS lemon_variant_id VARCHAR(100) NULL"))
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS lemon_update_url TEXT NULL"))
                
                # Family Plan columns
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS family_owner_id VARCHAR(36) NULL"))
                
                # Email notification preferences
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS email_renewal_enabled BOOLEAN DEFAULT TRUE"))
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS email_trial_enabled BOOLEAN DEFAULT TRUE"))
                
                # Theme preference
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS theme VARCHAR(10) DEFAULT 'dark'"))
                
                # Monthly budget cap
                db.session.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS monthly_budget NUMERIC(10,2) NULL"))
                
                # Worth-it rating on subscriptions
                db.session.execute(text("ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS worth_it_rating INTEGER NULL"))
                
                # Price history table
                db.session.execute(text("""
                    CREATE TABLE IF NOT EXISTS subscription_price_history (
                        id VARCHAR(36) PRIMARY KEY,
                        subscription_id VARCHAR(36) NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
                        old_cost NUMERIC(10,2) NOT NULL,
                        new_cost NUMERIC(10,2) NOT NULL,
                        currency VARCHAR(3) DEFAULT 'USD',
                        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                """))
                db.session.execute(text("CREATE INDEX IF NOT EXISTS idx_price_history_sub ON subscription_price_history(subscription_id)"))
                
                # Ensure family_invitations table exists
                db.session.execute(text("""
                    CREATE TABLE IF NOT EXISTS family_invitations (
                        id VARCHAR(36) PRIMARY KEY,
                        owner_id VARCHAR(36) NOT NULL,
                        email VARCHAR(255) NOT NULL,
                        token VARCHAR(64) UNIQUE NOT NULL,
                        status VARCHAR(20) DEFAULT 'pending',
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                """))
                
                db.session.commit()
                print("Database schema verified/updated.")
            except Exception as e:
                db.session.rollback()
                print(f"Migration notice (skipping): {e}")
            finally:
                db.session.remove()
            
            # Auto-set super admin
            try:
                admin_email = "k.ahmed.lara@gmail.com"
                admin_user = User.query.filter_by(email=admin_email).first()
                if admin_user and not admin_user.is_admin:
                    admin_user.is_admin = True
                    db.session.commit()
                    print(f"User {admin_email} promoted to Super Admin")
            except Exception as e:
                print(f"Admin setup warning: {e}")

    except Exception as e:
        print(f"CRITICAL ERROR during database initialization: {e}")
    
    # Start background scheduler
    if not app.debug or os.environ.get('WERKZEUG_RUN_MAIN') == 'true':
        start_scheduler()
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'message': 'SubTracker API is running'
        }), 200
    
    # Root endpoint
    @app.route('/', methods=['GET'])
    def root():
        return jsonify({
            'name': 'SubTracker API',
            'version': '1.0.0',
            'description': 'Subscription management API',
            'endpoints': {
                'auth': '/api/auth',
                'subscriptions': '/api/subscriptions',
                'analytics': '/api/analytics',
                'sms': '/api/sms',
                'health': '/api/health'
            }
        }), 200
    
    # Rate limit exceeded handler
    @app.errorhandler(429)
    def ratelimit_handler(e):
        return jsonify({'error': 'Too many requests. Please slow down and try again.'}), 429

    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Endpoint not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return jsonify({'error': 'Internal server error'}), 500
    
    return app


if __name__ == '__main__':
    app = create_app()
    app.run(
        host='localhost',
        port=8000,
        debug=Config.DEBUG
    )
