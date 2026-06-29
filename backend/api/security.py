"""
Security utilities for password hashing and validation
"""
from django.contrib.auth.hashers import make_password, check_password
from django.core.validators import EmailValidator
from django.core.exceptions import ValidationError
import re


def hash_password(password: str) -> str:
    """Hash a password using Django's password hasher"""
    return make_password(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return check_password(plain_password, hashed_password)


def validate_email(email: str) -> bool:
    """Validate email format"""
    validator = EmailValidator()
    try:
        validator(email)
        return True
    except ValidationError:
        return False


def validate_password_strength(password: str) -> tuple[bool, str]:
    """
    Validate password meets security requirements:
    - At least 8 characters
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one number
    """
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"
    
    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter"
    
    if not re.search(r'\d', password):
        return False, "Password must contain at least one number"
    
    return True, "Password is strong"


def sanitize_input(text: str) -> str:
    """Sanitize user input to prevent injection attacks"""
    if not text:
        return ""
    
    # Remove any potential SQL injection characters
    dangerous_chars = ["'", '"', ';', '--', '/*', '*/', 'xp_', 'sp_', 'exec', 'execute', 'script', '<', '>']
    sanitized = text
    
    for char in dangerous_chars:
        sanitized = sanitized.replace(char, '')
    
    return sanitized.strip()


def validate_phone_number(phone: str) -> bool:
    """Validate phone number format"""
    # Basic validation: 10-15 digits, optional + at start
    pattern = r'^\+?[0-9]{10,15}$'
    return bool(re.match(pattern, phone.replace('-', '').replace(' ', '')))
