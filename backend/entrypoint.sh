#!/bin/sh

# Wait for database to be ready (optional but recommended)
# Run migrations
echo "Running database migrations..."
flask db upgrade

# Start the application
echo "Starting Gunicorn..."
exec gunicorn --bind 0.0.0.0:5000 --workers 3 --threads 2 --timeout 60 --access-logfile - --error-logfile - "app:create_app()"
