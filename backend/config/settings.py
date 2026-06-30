import os
from dotenv import load_dotenv

# Load environment variables from a local .env file
load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'default-dev-secret-key-123')
    DEBUG = os.getenv('FLASK_ENV') == 'development'
    
    # AI Configs
    GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
    
    # Pathing definitions for Firebase Admin SDK private key (if utilizing a service account json file)
    FIREBASE_SERVICE_ACCOUNT_PATH = os.getenv('FIREBASE_SERVICE_ACCOUNT_PATH')