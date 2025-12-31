import sys
import os
sys.path.append(os.getcwd())
from app import create_app
from models import db, NotificationLog
from datetime import datetime, timedelta
app = create_app()
with app.app_context():
    last_24 = datetime.utcnow() - timedelta(hours=24)
    logs = NotificationLog.query.filter(NotificationLog.sent_at >= last_24).all()
    print(f"Found {len(logs)} logs in last 24h")
    for log in logs:
        print(f"Log: {log.notification_type} | Sent: {log.sent_at} | Delivered: {log.delivered}")
