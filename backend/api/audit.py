"""
Audit logging utilities
"""
from datetime import datetime
import httpx
from django.conf import settings
import json


def get_headers():
    """Get Supabase headers"""
    return {
        "apikey": settings.SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {settings.SUPABASE_ANON_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }


def get_client_ip(request):
    """Get client IP address from request"""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def log_audit(user_id=None, user_email=None, user_role=None, action=None, 
              resource=None, resource_id=None, ip_address=None, user_agent=None,
              status='success', details=None, request=None):
    """
    Log an audit event to the database
    
    Args:
        user_id: ID of user performing action
        user_email: Email of user
        user_role: Role of user (admin, security, etc.)
        action: Action performed (login, approve_visitor, etc.)
        resource: Resource affected (user, registration, etc.)
        resource_id: ID of affected resource
        ip_address: IP address of client
        user_agent: User agent string
        status: Status of action (success, failed, denied)
        details: Additional details as dict
        request: Django request object (to auto-extract IP and user agent)
    """
    try:
        # Auto-extract from request if provided
        if request:
            if not ip_address:
                ip_address = get_client_ip(request)
            if not user_agent:
                user_agent = request.META.get('HTTP_USER_AGENT', '')[:500]  # Limit length
        
        audit_data = {
            "user_id": user_id,
            "user_email": user_email,
            "user_role": user_role,
            "action": action,
            "resource": resource,
            "resource_id": resource_id,
            "ip_address": ip_address,
            "user_agent": user_agent,
            "status": status,
            "details": json.dumps(details) if details else None,
            "created_at": datetime.utcnow().isoformat()
        }
        
        with httpx.Client() as client:
            response = client.post(
                f"{settings.SUPABASE_URL}/rest/v1/audit_logs",
                json=audit_data,
                headers=get_headers(),
                timeout=5.0
            )
            
            if response.status_code not in [200, 201]:
                print(f"Failed to log audit: {response.text}")
                
    except Exception as e:
        # Don't let audit logging failure break the main flow
        print(f"Audit logging error: {e}")


# Convenience functions for common actions

def log_login(user_id, email, role, success=True, ip_address=None, request=None):
    """Log a login attempt"""
    log_audit(
        user_id=user_id,
        user_email=email,
        user_role=role,
        action='login',
        status='success' if success else 'failed',
        ip_address=ip_address,
        request=request
    )


def log_logout(user_id, email, role, request=None):
    """Log a logout"""
    log_audit(
        user_id=user_id,
        user_email=email,
        user_role=role,
        action='logout',
        status='success',
        request=request
    )


def log_registration(visitor_id, email, company, request=None):
    """Log a new visitor registration"""
    log_audit(
        user_email=email,
        user_role='visitor',
        action='register',
        resource='registration',
        resource_id=visitor_id,
        details={'company': company},
        request=request
    )


def log_approval(admin_id, admin_email, admin_role, visitor_id, visitor_name, approved=True, request=None):
    """Log visitor approval/rejection"""
    log_audit(
        user_id=admin_id,
        user_email=admin_email,
        user_role=admin_role,
        action='approve_visitor' if approved else 'reject_visitor',
        resource='registration',
        resource_id=visitor_id,
        details={'visitor_name': visitor_name},
        status='success',
        request=request
    )


def log_checkin(security_id, security_email, visitor_id, visitor_name, request=None):
    """Log visitor check-in"""
    log_audit(
        user_id=security_id,
        user_email=security_email,
        user_role='security',
        action='checkin_visitor',
        resource='registration',
        resource_id=visitor_id,
        details={'visitor_name': visitor_name},
        request=request
    )


def log_checkout(security_id, security_email, visitor_id, visitor_name, duration_minutes, request=None):
    """Log visitor check-out"""
    log_audit(
        user_id=security_id,
        user_email=security_email,
        user_role='security',
        action='checkout_visitor',
        resource='registration',
        resource_id=visitor_id,
        details={'visitor_name': visitor_name, 'duration_minutes': duration_minutes},
        request=request
    )


def log_user_creation(admin_id, admin_email, new_user_email, new_user_role, request=None):
    """Log new user creation"""
    log_audit(
        user_id=admin_id,
        user_email=admin_email,
        user_role='admin',
        action='create_user',
        resource='user',
        details={'new_user_email': new_user_email, 'new_user_role': new_user_role},
        request=request
    )


def log_company_creation(admin_id, admin_email, company_name, request=None):
    """Log new company creation"""
    log_audit(
        user_id=admin_id,
        user_email=admin_email,
        user_role='admin',
        action='create_company',
        resource='company',
        details={'company_name': company_name},
        request=request
    )


def log_access_denied(user_email, user_role, action, reason, request=None):
    """Log access denied"""
    log_audit(
        user_email=user_email,
        user_role=user_role,
        action=action,
        status='denied',
        details={'reason': reason},
        request=request
    )


def log_account_locked(email, reason, request=None):
    """Log account lockout"""
    log_audit(
        user_email=email,
        action='account_locked',
        status='locked',
        details={'reason': reason},
        request=request
    )
