import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Flask application configuration"""
    
    # Flask Settings
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    DEBUG = os.getenv('FLASK_ENV', 'development') == 'development'
    PROPAGATE_EXCEPTIONS = True
    
    # Database Settings
    SQLALCHEMY_DATABASE_URI = os.getenv(
        'DATABASE_URL',
        'postgresql://subtracker:securepassword@localhost:5432/subtracker'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ECHO = DEBUG
    
    # JWT Settings
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key-change-in-production')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=30)
    JWT_TOKEN_LOCATION = ['headers']
    JWT_HEADER_NAME = 'Authorization'
    JWT_HEADER_TYPE = 'Bearer'
    
    # CORS Settings
    CORS_ORIGINS = os.getenv(
        'CORS_ORIGINS',
        '*'
    ).split(',')
    
    # Email Settings (SendGrid)
    SENDGRID_API_KEY = os.getenv('SENDGRID_API_KEY')
    FROM_EMAIL = os.getenv('SENDGRID_FROM_EMAIL', 'noreply@subtracker.app')
    FROM_NAME = os.getenv('SENDGRID_FROM_NAME', 'SubTracker')
    
    # Exchange Rate API
    EXCHANGE_RATE_API_URL = 'https://api.exchangerate-api.com/v4/latest/'
    
    # Application Settings
    SUPPORTED_CURRENCIES = [
        'USD', 'EUR', 'GBP', 'MAD', 'CAD', 'AUD',
        'JPY', 'CHF', 'CNY', 'INR', 'BRL', 'MXN',
        'SGD', 'HKD', 'NOK', 'SEK', 'DKK', 'PLN',
        'TRY', 'ZAR', 'KRW', 'AED', 'SAR', 'THB',
        'NZD', 'ARS', 'COP', 'IDR', 'MYR', 'PHP',
    ]
    DEFAULT_CURRENCY = 'USD'
    DEFAULT_REMINDER_DAYS = 3
    
    # VAPID Keys for Browser Push Notifications
    VAPID_PUBLIC_KEY = os.getenv('VAPID_PUBLIC_KEY')
    VAPID_PRIVATE_KEY = os.getenv('VAPID_PRIVATE_KEY')
    VAPID_CLAIMS_EMAIL = os.getenv('VAPID_CLAIMS_EMAIL', 'mailto:admin@subtracker.app')
    
    # Frontend URL
    FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:5173').rstrip('/')
