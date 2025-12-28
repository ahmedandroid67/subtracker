import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from models import db
from services.notifications import mail
from services.scheduler import start_scheduler

def create_app():
    """Create and configure the Flask application"""
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Initialize extensions
    db.init_app(app)
    CORS(app, origins=Config.CORS_ORIGINS)
    JWTManager(app)
    mail.init_app(app)
    
    # Register blueprints
    from routes.auth import auth_bp
    from routes.subscriptions import subscriptions_bp
    from routes.analytics import analytics_bp
    from routes.sms import sms_bp
    from routes.payment_methods import payment_methods_bp
    from routes.notifications import notifications_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(subscriptions_bp, url_prefix='/api/subscriptions')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(sms_bp, url_prefix='/api/sms')
    app.register_blueprint(payment_methods_bp, url_prefix='/api/payment-methods')
    app.register_blueprint(notifications_bp, url_prefix='/api/notifications')
    
    # Create database tables
    try:
        with app.app_context():
            print("Attempting to create database tables...")
            db.create_all()
            print("Database tables created successfully!")
    except Exception as e:
        print(f"CRITICAL ERROR during database initialization: {e}")
        # In production, we might want to continue and let requests fail, 
        # but here we'll log it clearly.
    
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
        host='0.0.0.0',
        port=5000,
        debug=Config.DEBUG
    )
