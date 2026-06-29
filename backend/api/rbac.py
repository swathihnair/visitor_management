"""
Role-Based Access Control (RBAC) utilities
"""
from functools import wraps
from rest_framework.response import Response
from rest_framework import status
from datetime import datetime, timedelta
import httpx
from django.conf import settings

# Role hierarchy
ROLES = {
    'admin': 4,
    'security': 3,
    'company-admin': 2,
    'visitor': 1
}

# Define permissions for each role
ROLE_PERMISSIONS = {
    'admin': [
        'view_all_users',
        'create_user',
        'delete_user',
        'view_all_registrations',
        'approve_registration',
        'reject_registration',
        'view_all_companies',
        'create_company',
        'delete_company',
        'view_audit_logs',
        'manage_system'
    ],
    'security': [
        'view_all_registrations',
        'approve_registration',
        'reject_registration',
        'checkin_visitor',
        'checkout_visitor',
        'view_checkouts'
    ],
    'company-admin': [
        'view_own_company_registrations',
        'approve_own_company_registration',
        'reject_own_company_registration'
    ],
    'visitor': [
        'view_own_pass',
        'view_own_registration'
    ]
}


def get_headers():
    """Get Supabase headers"""
    return {
        "apikey": settings.SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {settings.SUPABASE_ANON_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }


def require_role(*allowed_roles):
    """
    Decorator to restrict endpoint access to specific roles
    Usage: @require_role('admin', 'security')
    """
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            # Get user role from request
            user_role = request.data.get('role') or request.GET.get('role')
            
            # Get from JWT token if available
            auth_header = request.headers.get('Authorization', '')
            if auth_header.startswith('Bearer '):
                # In production, decode JWT to get role
                # For now, we'll rely on the role passed in request
                pass
            
            if not user_role:
                return Response(
                    {"detail": "Role not specified"},
                    status=status.HTTP_401_UNAUTHORIZED
                )
            
            if user_role not in allowed_roles:
                return Response(
                    {"detail": f"Access denied. Required roles: {', '.join(allowed_roles)}"},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator


def require_permission(permission):
    """
    Decorator to check if user has specific permission
    Usage: @require_permission('approve_registration')
    """
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            user_role = request.data.get('role') or request.GET.get('role')
            
            if not user_role:
                return Response(
                    {"detail": "Role not specified"},
                    status=status.HTTP_401_UNAUTHORIZED
                )
            
            user_permissions = ROLE_PERMISSIONS.get(user_role, [])
            
            if permission not in user_permissions:
                return Response(
                    {"detail": f"Permission denied. Required: {permission}"},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator


def has_permission(role, permission):
    """Check if a role has a specific permission"""
    return permission in ROLE_PERMISSIONS.get(role, [])


def check_account_locked(email):
    """
    Check if account is locked
    Returns: (is_locked, reason, unlock_time)
    """
    try:
        with httpx.Client() as client:
            response = client.get(
                f"{settings.SUPABASE_URL}/rest/v1/account_locks?email=eq.{email}",
                headers=get_headers(),
                timeout=5.0
            )
            
            if response.status_code == 200:
                locks = response.json()
                if locks:
                    lock = locks[0]
                    unlock_at = datetime.fromisoformat(lock['unlock_at'].replace('Z', '+00:00'))
                    
                    # Check if still locked
                    if datetime.utcnow() < unlock_at.replace(tzinfo=None):
                        return True, lock.get('reason', 'Account locked'), unlock_at
                    else:
                        # Lock expired, remove it
                        client.delete(
                            f"{settings.SUPABASE_URL}/rest/v1/account_locks?email=eq.{email}",
                            headers=get_headers()
                        )
                        return False, None, None
        
        return False, None, None
    except Exception as e:
        print(f"Error checking account lock: {e}")
        return False, None, None


def record_failed_login(email, ip_address):
    """
    Record a failed login attempt and lock account if threshold exceeded
    Returns: (should_lock, attempts_count)
    """
    MAX_ATTEMPTS = 5
    LOCKOUT_DURATION_MINUTES = 30
    
    try:
        with httpx.Client() as client:
            # Record the failed attempt
            client.post(
                f"{settings.SUPABASE_URL}/rest/v1/failed_login_attempts",
                json={
                    "email": email,
                    "ip_address": ip_address,
                    "attempt_time": datetime.utcnow().isoformat()
                },
                headers=get_headers(),
                timeout=5.0
            )
            
            # Count recent failed attempts (last 30 minutes)
            since_time = (datetime.utcnow() - timedelta(minutes=30)).isoformat()
            count_response = client.get(
                f"{settings.SUPABASE_URL}/rest/v1/failed_login_attempts?email=eq.{email}&attempt_time=gte.{since_time}",
                headers=get_headers(),
                timeout=5.0
            )
            
            if count_response.status_code == 200:
                attempts = count_response.json()
                attempt_count = len(attempts)
                
                if attempt_count >= MAX_ATTEMPTS:
                    # Lock the account
                    unlock_time = datetime.utcnow() + timedelta(minutes=LOCKOUT_DURATION_MINUTES)
                    
                    # Check if lock already exists
                    existing_lock = client.get(
                        f"{settings.SUPABASE_URL}/rest/v1/account_locks?email=eq.{email}",
                        headers=get_headers()
                    )
                    
                    if existing_lock.status_code == 200 and existing_lock.json():
                        # Update existing lock
                        client.patch(
                            f"{settings.SUPABASE_URL}/rest/v1/account_locks?email=eq.{email}",
                            json={
                                "locked_at": datetime.utcnow().isoformat(),
                                "unlock_at": unlock_time.isoformat(),
                                "failed_attempts": attempt_count,
                                "reason": f"Too many failed login attempts ({attempt_count})"
                            },
                            headers=get_headers()
                        )
                    else:
                        # Create new lock
                        client.post(
                            f"{settings.SUPABASE_URL}/rest/v1/account_locks",
                            json={
                                "email": email,
                                "locked_at": datetime.utcnow().isoformat(),
                                "unlock_at": unlock_time.isoformat(),
                                "failed_attempts": attempt_count,
                                "reason": f"Too many failed login attempts ({attempt_count})"
                            },
                            headers=get_headers()
                        )
                    
                    return True, attempt_count
                
                return False, attempt_count
        
        return False, 0
    except Exception as e:
        print(f"Error recording failed login: {e}")
        return False, 0


def clear_failed_attempts(email):
    """Clear failed login attempts after successful login"""
    try:
        with httpx.Client() as client:
            client.delete(
                f"{settings.SUPABASE_URL}/rest/v1/failed_login_attempts?email=eq.{email}",
                headers=get_headers(),
                timeout=5.0
            )
    except Exception:
        pass
