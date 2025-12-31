import os
from dotenv import load_dotenv
load_dotenv()
key = os.getenv("SENDGRID_API_KEY")
print(f"SENDGRID_API_KEY: {'Configured' if key else 'NOT Configured'}")
if key:
    print(f"Key length: {len(key)}")
    print(f"Starts with: {key[:5]}...")
