"""
CSRF Token utilities for API
"""
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_exempt
from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(['GET'])
@ensure_csrf_cookie
def get_csrf_token(request):
    """
    Get CSRF token for frontend
    Call this endpoint before making POST/PUT/DELETE requests
    """
    csrf_token = get_token(request)
    return Response({
        'csrfToken': csrf_token,
        'detail': 'CSRF cookie set'
    })


def csrf_exempt_if_jwt(view_func):
    """
    Decorator to exempt CSRF check if JWT token is present
    Use this for API endpoints that accept JWT authentication
    """
    def wrapper(request, *args, **kwargs):
        # If JWT token is present, exempt from CSRF
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            return csrf_exempt(view_func)(request, *args, **kwargs)
        
        # Otherwise, require CSRF token
        return view_func(request, *args, **kwargs)
    
    return wrapper
