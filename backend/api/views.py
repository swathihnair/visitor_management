from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from datetime import datetime, timedelta
from django.views.decorators.csrf import csrf_exempt
from rest_framework_simplejwt.tokens import RefreshToken
import httpx
import json
import logging

# Try to import security utilities
try:
    from .security import (
        hash_password,
        verify_password,
        validate_email,
        validate_password_strength,
        sanitize_input,
        validate_phone_number
    )
    SECURITY_ENABLED = True
except ImportError:
    SECURITY_ENABLED = False
    logger = logging.getLogger(__name__)
    logger.warning("Security module not found, using basic authentication")

# Try to import RBAC utilities
try:
    from .rbac import (
        require_role,
        require_permission,
        check_account_locked,
        record_failed_login,
        clear_failed_attempts
    )
    RBAC_ENABLED = True
except ImportError:
    RBAC_ENABLED = False
    # Create dummy decorators
    def require_role(*roles):
        def decorator(func):
            return func
        return decorator
    def require_permission(perm):
        def decorator(func):
            return func
        return decorator

# Try to import audit logging
try:
    from .audit import (
        log_login,
        log_registration,
        log_approval,
        log_checkin,
        log_checkout,
        log_access_denied,
        log_account_locked
    )
    AUDIT_ENABLED = True
except ImportError:
    AUDIT_ENABLED = False
    # Create dummy functions
    def log_login(*args, **kwargs): pass
    def log_registration(*args, **kwargs): pass
    def log_approval(*args, **kwargs): pass
    def log_checkin(*args, **kwargs): pass
    def log_checkout(*args, **kwargs): pass
    def log_access_denied(*args, **kwargs): pass
    def log_account_locked(*args, **kwargs): pass

# Try to import rate limiting
try:
    from django_ratelimit.decorators import ratelimit
    RATELIMIT_ENABLED = True
except ImportError:
    RATELIMIT_ENABLED = False
    # Create a dummy decorator if ratelimit is not available
    def ratelimit(*args, **kwargs):
        def decorator(func):
            return func
        return decorator

# Configure logging
logger = logging.getLogger(__name__)

# Supabase configuration
SUPABASE_URL = settings.SUPABASE_URL
SUPABASE_KEY = settings.SUPABASE_ANON_KEY


def get_headers():
    """Get Supabase headers"""
    return {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }


@api_view(['GET'])
def root(request):
    """Root endpoint"""
    return Response({
        "message": "Django Backend API is running",
        "status": "ok",
        "framework": "Django + Django REST Framework"
    })


# ==================== REGISTRATIONS ====================

@api_view(['POST'])
@ratelimit(key='ip', rate='10/h', method='POST')
def register(request):
    """Register a new visitor with security validation and audit logging"""
    try:
        # Get and sanitize inputs
        name = sanitize_input(request.data.get('name', '')) if SECURITY_ENABLED else request.data.get('name', '')
        company = sanitize_input(request.data.get('company', '')) if SECURITY_ENABLED else request.data.get('company', '')
        purpose = sanitize_input(request.data.get('purpose', '')) if SECURITY_ENABLED else request.data.get('purpose', '')
        phone = sanitize_input(request.data.get('phone', '')) if SECURITY_ENABLED else request.data.get('phone', '')
        email = request.data.get('email', '').strip().lower()
        password = request.data.get('password', '')
        
        # Validate required fields
        if not all([name, company, purpose, email, password]):
            return Response(
                {"detail": "All fields are required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate email format
        if SECURITY_ENABLED and not validate_email(email):
            return Response(
                {"detail": "Invalid email format"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate password strength
        if SECURITY_ENABLED:
            is_strong, password_msg = validate_password_strength(password)
            if not is_strong:
                return Response(
                    {"detail": password_msg},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Validate phone number
        if SECURITY_ENABLED and phone and not validate_phone_number(phone):
            return Response(
                {"detail": "Invalid phone number format"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Hash the password before storing
        hashed_password = hash_password(password) if SECURITY_ENABLED else password
        
        data = {
            "name": name,
            "company": company,
            "purpose": purpose,
            "phone": phone,
            "email": email,
            "password": hashed_password,
            "status": "pending",
            "created_at": request.data.get('timestamp', datetime.utcnow().isoformat())
        }
        
        if request.data.get('photo'):
            data["photo"] = request.data.get('photo')
        
        with httpx.Client() as client:
            response = client.post(
                f"{SUPABASE_URL}/rest/v1/registrations",
                json=data,
                headers=get_headers(),
                timeout=10.0
            )
            
            if response.status_code in [200, 201]:
                result = response.json()
                visitor_id = result[0]["id"] if result else None
                
                # Audit log registration
                if AUDIT_ENABLED:
                    log_registration(visitor_id, email, company, request)
                
                logger.info(f"New visitor registration: {email}")
                
                return Response({
                    "message": "Registration submitted successfully. Awaiting company approval to activate your account.",
                    "id": visitor_id,
                    "status": "pending",
                    "email": email
                })
            else:
                logger.error(f"Registration failed: {response.text}")
                return Response(
                    {"detail": "Failed to save registration"},
                    status=response.status_code
                )
            
    except Exception as e:
        logger.error(f"Registration error: {str(e)}")
        return Response(
            {"detail": "Internal server error"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_registrations(request):
    """Get all registrations"""
    try:
        with httpx.Client() as client:
            response = client.get(
                f"{SUPABASE_URL}/rest/v1/registrations?order=created_at.desc",
                headers=get_headers()
            )
            
            if response.status_code == 200:
                return Response(response.json())
            else:
                return Response(
                    {"detail": "Failed to fetch registrations"},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
                
    except Exception as e:
        return Response(
            {"detail": "Internal server error"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def approve_registration(request):
    """Approve or reject a visitor registration"""
    try:
        visitor_id = request.data.get('visitor_id')
        admin_id = request.data.get('admin_id')
        action = request.data.get('action')
        
        with httpx.Client() as client:
            # Get visitor details
            visitor_response = client.get(
                f"{SUPABASE_URL}/rest/v1/registrations?id=eq.{visitor_id}",
                headers=get_headers()
            )
            
            if visitor_response.status_code != 200:
                return Response(
                    {"detail": "Visitor not found"},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            visitor = visitor_response.json()[0]
            
            if action == 'approve':
                # Calculate QR code expiry
                expiry_days = 30 if visitor['purpose'].lower() == "intern" else 1
                expiry_date = datetime.utcnow() + timedelta(days=expiry_days)
                
                # Generate QR code data
                qr_data = {
                    "id": visitor['id'],
                    "name": visitor['name'],
                    "company": visitor['company'],
                    "purpose": visitor['purpose'],
                    "approvedAt": datetime.utcnow().isoformat(),
                    "expiresAt": expiry_date.isoformat()
                }
                
                # Update registration with approval
                update_data = {
                    "status": "approved",
                    "qr_code": json.dumps(qr_data),
                    "qr_expiry": expiry_date.isoformat(),
                    "approved_by": admin_id,
                    "approved_at": datetime.utcnow().isoformat()
                }
                
                # Create visitor user account if email and password are provided
                account_created = False
                if visitor.get('email') and visitor.get('password'):
                    # First check if user already exists
                    check_user = client.get(
                        f"{SUPABASE_URL}/rest/v1/users?email=eq.{visitor['email']}&role=eq.visitor",
                        headers=get_headers(),
                        timeout=10.0
                    )
                    
                    if check_user.status_code == 200 and len(check_user.json()) == 0:
                        # User doesn't exist, create new account
                        # NOTE: Password is already hashed from registration
                        user_data = {
                            "name": visitor['name'],
                            "email": visitor['email'],
                            "password": visitor['password'],  # Already hashed
                            "role": "visitor",
                            "created_at": datetime.utcnow().isoformat()
                        }
                        
                        user_response = client.post(
                            f"{SUPABASE_URL}/rest/v1/users",
                            json=user_data,
                            headers=get_headers(),
                            timeout=10.0
                        )
                        
                        if user_response.status_code in [200, 201]:
                            account_created = True
                            logger.info(f"Visitor account created: {visitor['email']}")
                        else:
                            logger.error(f"Failed to create user account: {user_response.text}")
                    else:
                        # User already exists
                        if check_user.status_code == 200 and len(check_user.json()) > 0:
                            account_created = True
                
                response = client.patch(
                    f"{SUPABASE_URL}/rest/v1/registrations?id=eq.{visitor_id}",
                    json=update_data,
                    headers=get_headers()
                )
                
                if response.status_code in [200, 204]:
                    msg = "Visitor approved successfully. Account created - visitor can now login." if account_created else "Visitor approved successfully."
                    return Response({
                        "message": msg,
                        "qr_code": qr_data,
                        "expiry": expiry_date.isoformat(),
                        "account_created": account_created
                    })
                else:
                    return Response(
                        {"detail": "Failed to approve visitor"},
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR
                    )
            
            elif action == 'reject':
                update_data = {
                    "status": "rejected",
                    "approved_by": admin_id,
                    "approved_at": datetime.utcnow().isoformat()
                }
                
                response = client.patch(
                    f"{SUPABASE_URL}/rest/v1/registrations?id=eq.{visitor_id}",
                    json=update_data,
                    headers=get_headers()
                )
                
                if response.status_code in [200, 204]:
                    return Response({"message": "Visitor rejected"})
                else:
                    return Response(
                        {"detail": "Failed to reject visitor"},
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR
                    )
            
            else:
                return Response(
                    {"detail": "Invalid action"},
                    status=status.HTTP_400_BAD_REQUEST
                )
                
    except Exception as e:
        return Response(
            {"detail": f"Internal server error: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def checkin_visitor(request):
    """Check in a visitor"""
    try:
        visitor_id = request.data.get('visitor_id')
        
        with httpx.Client() as client:
            # Get visitor details
            visitor_response = client.get(
                f"{SUPABASE_URL}/rest/v1/registrations?id=eq.{visitor_id}",
                headers=get_headers()
            )
            
            if visitor_response.status_code != 200:
                return Response(
                    {"detail": "Visitor not found"},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            visitors = visitor_response.json()
            if not visitors:
                return Response(
                    {"detail": "Visitor not found"},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            visitor = visitors[0]
            
            # Check if visitor is approved
            if visitor['status'] != 'approved':
                return Response(
                    {"detail": "Visitor not approved yet"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check if already checked in
            if visitor.get('checked_in_at'):
                return Response(
                    {"detail": "Visitor already checked in"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check if QR code is expired
            if visitor.get('qr_expiry'):
                expiry = datetime.fromisoformat(visitor['qr_expiry'].replace('Z', '+00:00'))
                if datetime.utcnow() > expiry.replace(tzinfo=None):
                    return Response(
                        {"detail": "QR code expired"},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            
            # Update with check-in time
            update_data = {
                "checked_in_at": datetime.utcnow().isoformat()
            }
            
            response = client.patch(
                f"{SUPABASE_URL}/rest/v1/registrations?id=eq.{visitor_id}",
                json=update_data,
                headers=get_headers()
            )
            
            if response.status_code in [200, 204]:
                return Response({
                    "message": "Check-in successful",
                    "visitor_name": visitor['name'],
                    "company": visitor['company']
                })
            else:
                return Response(
                    {"detail": "Failed to check in visitor"},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
                
    except Exception as e:
        return Response(
            {"detail": f"Internal server error: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def checkout_visitor(request):
    """Check out a visitor"""
    try:
        visitor_id = request.data.get('visitor_id')
        
        with httpx.Client() as client:
            # Get visitor details
            visitor_response = client.get(
                f"{SUPABASE_URL}/rest/v1/registrations?id=eq.{visitor_id}",
                headers=get_headers()
            )
            
            if visitor_response.status_code != 200:
                return Response(
                    {"detail": "Visitor not found"},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            visitors = visitor_response.json()
            if not visitors:
                return Response(
                    {"detail": "Visitor not found"},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            visitor = visitors[0]
            
            # Check if visitor is checked in
            if not visitor.get('checked_in_at'):
                return Response(
                    {"detail": "Visitor has not checked in yet"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Calculate duration in minutes
            checked_in_time = datetime.fromisoformat(visitor['checked_in_at'].replace('Z', '+00:00'))
            checked_out_time = datetime.utcnow()
            duration_minutes = int((checked_out_time - checked_in_time.replace(tzinfo=None)).total_seconds() / 60)
            
            # Create checkout record
            checkout_data = {
                "visitor_id": visitor['id'],
                "visitor_name": visitor['name'],
                "company": visitor['company'],
                "purpose": visitor.get('purpose'),
                "checked_in_at": visitor['checked_in_at'],
                "checked_out_at": checked_out_time.isoformat(),
                "duration_minutes": duration_minutes,
                "created_at": checked_out_time.isoformat()
            }
            
            checkout_response = client.post(
                f"{SUPABASE_URL}/rest/v1/checkouts",
                json=checkout_data,
                headers=get_headers()
            )
            
            # Remove checked_in_at from registrations
            update_data = {"checked_in_at": None}
            
            response = client.patch(
                f"{SUPABASE_URL}/rest/v1/registrations?id=eq.{visitor_id}",
                json=update_data,
                headers=get_headers()
            )
            
            if response.status_code in [200, 204]:
                return Response({
                    "message": "Check-out successful",
                    "visitor_name": visitor['name'],
                    "company": visitor['company'],
                    "duration_minutes": duration_minutes
                })
            else:
                return Response(
                    {"detail": "Failed to check out visitor"},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
                
    except Exception as e:
        return Response(
            {"detail": f"Internal server error: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# ==================== COMPANIES ====================

@api_view(['POST'])
def add_company(request):
    """Add a new company"""
    try:
        company_data = {
            "name": request.data.get('name'),
            "building": request.data.get('building'),
            "floor": request.data.get('floor'),
            "email": request.data.get('email'),
            "created_at": datetime.utcnow().isoformat()
        }
        
        with httpx.Client() as client:
            response = client.post(
                f"{SUPABASE_URL}/rest/v1/companies",
                json=company_data,
                headers=get_headers(),
                timeout=10.0
            )
            
            if response.status_code in [200, 201]:
                result = response.json()
                company_id = result[0]["id"] if result else None
                
                # If email and password provided, create company admin user
                if request.data.get('email') and request.data.get('password') and company_id:
                    user_data = {
                        "name": f"{request.data.get('name')} Admin",
                        "email": request.data.get('email'),
                        "password": request.data.get('password'),
                        "role": "company-admin",
                        "company_id": company_id,
                        "created_at": datetime.utcnow().isoformat()
                    }
                    
                    client.post(
                        f"{SUPABASE_URL}/rest/v1/users",
                        json=user_data,
                        headers=get_headers(),
                        timeout=10.0
                    )
                
                return Response({
                    "message": "Company added successfully",
                    "data": result[0] if result else None
                })
            else:
                return Response(
                    {"detail": "Failed to add company"},
                    status=response.status_code
                )
    except Exception as e:
        return Response(
            {"detail": f"Internal server error: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_companies(request):
    """Get all companies"""
    try:
        with httpx.Client() as client:
            response = client.get(
                f"{SUPABASE_URL}/rest/v1/companies?order=created_at.desc",
                headers=get_headers()
            )
            
            if response.status_code == 200:
                return Response(response.json())
            else:
                return Response(
                    {"detail": "Failed to fetch companies"},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
    except Exception as e:
        return Response(
            {"detail": "Internal server error"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
def delete_company(request, company_id):
    """Delete a company"""
    try:
        with httpx.Client() as client:
            response = client.delete(
                f"{SUPABASE_URL}/rest/v1/companies?id=eq.{company_id}",
                headers=get_headers(),
                timeout=10.0
            )
            
            if response.status_code in [200, 204]:
                return Response({"message": "Company deleted successfully"})
            else:
                return Response(
                    {"detail": f"Failed to delete company: {response.text}"},
                    status=response.status_code
                )
    except Exception as e:
        return Response(
            {"detail": f"Internal server error: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# ==================== BUILDINGS ====================

@api_view(['POST'])
def add_building(request):
    """Add a new building"""
    try:
        data = {
            "name": request.data.get('name'),
            "address": request.data.get('address'),
            "created_at": datetime.utcnow().isoformat()
        }
        
        with httpx.Client() as client:
            response = client.post(
                f"{SUPABASE_URL}/rest/v1/buildings",
                json=data,
                headers=get_headers(),
                timeout=10.0
            )
            
            if response.status_code in [200, 201]:
                result = response.json()
                return Response({
                    "message": "Building added successfully",
                    "data": result[0] if result else None
                })
            else:
                return Response(
                    {"detail": "Failed to add building"},
                    status=response.status_code
                )
    except Exception as e:
        return Response(
            {"detail": f"Internal server error: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_buildings(request):
    """Get all buildings"""
    try:
        with httpx.Client() as client:
            response = client.get(
                f"{SUPABASE_URL}/rest/v1/buildings?order=created_at.desc",
                headers=get_headers()
            )
            
            if response.status_code == 200:
                return Response(response.json())
            else:
                return Response(
                    {"detail": "Failed to fetch buildings"},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
    except Exception as e:
        return Response(
            {"detail": "Internal server error"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# ==================== USERS ====================

@api_view(['POST'])
@ratelimit(key='ip', rate='5/m', method='POST')
def login_user(request):
    """Login a user with rate limiting, account lockout, and audit logging"""
    try:
        email = request.data.get('email', '').strip().lower()
        password = request.data.get('password', '')
        role = request.data.get('role', '')
        
        # Validate inputs
        if not all([email, password, role]):
            return Response(
                {"detail": "Email, password, and role are required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate email if security module is enabled
        if SECURITY_ENABLED and not validate_email(email):
            return Response(
                {"detail": "Invalid email format"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if account is locked
        if RBAC_ENABLED:
            is_locked, lock_reason, unlock_time = check_account_locked(email)
            if is_locked:
                if AUDIT_ENABLED:
                    log_account_locked(email, lock_reason, request)
                
                minutes_left = int((unlock_time - datetime.utcnow()).total_seconds() / 60)
                return Response(
                    {"detail": f"Account locked. {lock_reason}. Try again in {minutes_left} minutes."},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        with httpx.Client() as client:
            response = client.get(
                f"{SUPABASE_URL}/rest/v1/users?email=eq.{email}&role=eq.{role}",
                headers=get_headers(),
                timeout=10.0
            )
            
            if response.status_code == 200:
                users = response.json()
                if users and len(users) > 0:
                    user = users[0]
                    stored_password = user["password"]
                    
                    # Check if password is hashed (starts with pbkdf2_sha256$)
                    password_valid = False
                    if stored_password.startswith('pbkdf2_sha256$'):
                        # Verify hashed password
                        if SECURITY_ENABLED:
                            password_valid = verify_password(password, stored_password)
                        else:
                            # Security module not available, cannot verify hashed password
                            return Response(
                                {"detail": "Server configuration error. Please contact administrator."},
                                status=status.HTTP_500_INTERNAL_SERVER_ERROR
                            )
                    else:
                        # Plain text password (legacy)
                        password_valid = (password == stored_password)
                    
                    if password_valid:
                        # Clear failed attempts on successful login
                        if RBAC_ENABLED:
                            clear_failed_attempts(email)
                        
                        # Get company name if company_id exists
                        company_name = None
                        if user.get("company_id"):
                            company_response = client.get(
                                f"{SUPABASE_URL}/rest/v1/companies?id=eq.{user['company_id']}",
                                headers=get_headers(),
                                timeout=5.0
                            )
                            if company_response.status_code == 200:
                                companies = company_response.json()
                                if companies:
                                    company_name = companies[0]["name"]
                        
                        # Generate JWT tokens
                        refresh = RefreshToken()
                        refresh['user_id'] = user["id"]
                        refresh['email'] = user["email"]
                        refresh['role'] = user["role"]
                        
                        # Audit log successful login
                        if AUDIT_ENABLED:
                            log_login(user["id"], email, role, success=True, request=request)
                        
                        logger.info(f"Successful login: {email} as {role}")
                        
                        return Response({
                            "message": "Login successful",
                            "user_id": user["id"],
                            "name": user["name"],
                            "email": user["email"],
                            "role": user["role"],
                            "company_id": user.get("company_id"),
                            "company_name": company_name,
                            "access_token": str(refresh.access_token),
                            "refresh_token": str(refresh)
                        })
                    else:
                        # Failed login - record attempt
                        if RBAC_ENABLED:
                            from .audit import get_client_ip
                            ip = get_client_ip(request)
                            should_lock, attempt_count = record_failed_login(email, ip)
                            
                            if should_lock:
                                if AUDIT_ENABLED:
                                    log_account_locked(
                                        email, 
                                        f"Too many failed login attempts ({attempt_count})",
                                        request
                                    )
                                return Response(
                                    {"detail": f"Account locked due to {attempt_count} failed attempts. Try again in 30 minutes."},
                                    status=status.HTTP_403_FORBIDDEN
                                )
                        
                        # Audit log failed login
                        if AUDIT_ENABLED:
                            log_login(user["id"], email, role, success=False, request=request)
                        
                        logger.warning(f"Failed login attempt: {email}")
                        return Response(
                            {"detail": "Invalid credentials"},
                            status=status.HTTP_401_UNAUTHORIZED
                        )
                else:
                    # Audit log failed login (user not found)
                    if AUDIT_ENABLED:
                        log_login(None, email, role, success=False, request=request)
                    
                    return Response(
                        {"detail": "User not found"},
                        status=status.HTTP_404_NOT_FOUND
                    )
            else:
                return Response(
                    {"detail": "Failed to fetch user"},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        return Response(
            {"detail": "Internal server error"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def create_user(request):
    """Create a new user"""
    try:
        data = {
            "name": request.data.get('name'),
            "email": request.data.get('email'),
            "password": request.data.get('password'),
            "role": request.data.get('role'),
            "company_id": request.data.get('company_id'),
            "created_at": datetime.utcnow().isoformat()
        }
        
        with httpx.Client() as client:
            response = client.post(
                f"{SUPABASE_URL}/rest/v1/users",
                json=data,
                headers=get_headers(),
                timeout=10.0
            )
            
            if response.status_code in [200, 201]:
                result = response.json()
                return Response({
                    "message": "User created successfully",
                    "data": result[0] if result else None
                })
            else:
                return Response(
                    {"detail": "Failed to create user"},
                    status=response.status_code
                )
    except Exception as e:
        return Response(
            {"detail": f"Internal server error: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# ==================== CHECKOUTS ====================

@api_view(['GET'])
def get_checkouts(request):
    """Get checkout history"""
    try:
        with httpx.Client() as client:
            response = client.get(
                f"{SUPABASE_URL}/rest/v1/checkouts?order=checked_out_at.desc&limit=100",
                headers=get_headers()
            )
            
            if response.status_code == 200:
                return Response(response.json())
            else:
                return Response(
                    {"detail": "Failed to fetch checkout history"},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
    except Exception as e:
        return Response(
            {"detail": "Internal server error"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
