"""
Twilio SMS service for sending notifications
"""
from twilio.rest import Client
import os
from datetime import datetime, timedelta

class SMSService:
    def __init__(self):
        # Twilio credentials from environment variables
        self.account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        self.auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        self.from_number = os.getenv('TWILIO_PHONE_NUMBER')
        
        # Initialize Twilio client
        if self.account_sid and self.auth_token:
            self.client = Client(self.account_sid, self.auth_token)
        else:
            self.client = None
            print("Warning: Twilio credentials not configured")
    
    def send_sms(self, to_number, message):
        """
        Send an SMS message
        Args:
            to_number: Phone number in E.164 format (+1234567890)
            message: SMS message content
        Returns:
            dict: Result with success status and message SID
        """
        if not self.client:
            return {
                'success': False,
                'error': 'Twilio not configured'
            }
        
        try:
            # Ensure number starts with + for E.164 format
            if not to_number.startswith('+'):
                to_number = '+' + to_number
                
            message = self.client.messages.create(
                body=message,
                from_=self.from_number,
                to=to_number
            )
            
            return {
                'success': True,
                'message_sid': message.sid,
                'status': message.status
            }
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def send_renewal_reminder(self, subscription, user):
        """
        Send SMS reminder for upcoming subscription renewal
        Args:
            subscription: Subscription object
            user: User object with phone number
        Returns:
            dict: Result of SMS send operation
        """
        if not user.phone_number or not user.sms_enabled:
            return {'success': False, 'error': 'SMS not enabled for user'}
        
        # Calculate days until renewal
        days_until = (subscription.next_billing_date - datetime.utcnow().date()).days
        
        # Format message
        message = f"""🔔 SubTracker Reminder

{subscription.service_name} will renew in {days_until} day{'s' if days_until != 1 else ''}.

Amount: {subscription.currency} {subscription.cost}
Date: {subscription.next_billing_date.strftime('%B %d, %Y')}

Reply STOP to unsubscribe from SMS alerts."""
        
        return self.send_sms(user.phone_number, message)
    
    def send_verification_code(self, phone_number, code):
        """
        Send phone verification code
        Args:
            phone_number: Phone number to verify
            code: 6-digit verification code
        Returns:
            dict: Result of SMS send operation
        """
        message = f"""Your SubTracker verification code is: {code}

This code will expire in 10 minutes.

If you didn't request this code, please ignore this message."""
        
        return self.send_sms(phone_number, message)
    
    def send_trial_ending_alert(self, subscription, user):
        """
        Send SMS alert for ending trial  
        Args:
            subscription: Subscription object
            user: User object
        Returns:
            dict: Result of SMS send operation
        """
        if not user.phone_number or not user.sms_enabled:
            return {'success': False, 'error': 'SMS not enabled for user'}
        
        days_until = (subscription.trial_end_date - datetime.utcnow().date()).days
        
        message = f"""⚠️ Trial Ending Soon

Your {subscription.service_name} free trial ends in {days_until} day{'s' if days_until != 1 else ''}.

You'll be charged {subscription.currency} {subscription.cost} on {subscription.trial_end_date.strftime('%B %d')}.

Manage subscription: subtracker.app"""
        
        return self.send_sms(user.phone_number, message)


# Singleton instance
sms_service = SMSService()
