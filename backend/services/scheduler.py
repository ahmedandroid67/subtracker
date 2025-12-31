from apscheduler.schedulers.background import BackgroundScheduler
from services.notifications import check_and_send_reminders
import atexit

scheduler = BackgroundScheduler()

def start_scheduler():
    """Start the background scheduler for notifications"""
    # Check for reminders daily at 00:00 AM (Midnight)
    scheduler.add_job(
        func=check_and_send_reminders,
        trigger='cron',
        hour=0,
        minute=0,
        id='daily_reminder_check',
        name='Check and send daily renewal reminders',
        replace_existing=True
    )
    
    scheduler.start()
    print("Scheduler started - will check for reminders daily at 00:00 AM (Midnight)")
    
    # Shut down the scheduler when exiting the app
    atexit.register(lambda: scheduler.shutdown())


def stop_scheduler():
    """Stop the background scheduler"""
    scheduler.shutdown()
    print("Scheduler stopped")
