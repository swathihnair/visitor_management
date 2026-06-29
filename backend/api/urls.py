from django.urls import path
from . import views
from .csrf_utils import get_csrf_token

urlpatterns = [
    # Root
    path('', views.root, name='root'),
    
    # CSRF Token
    path('csrf', get_csrf_token, name='csrf_token'),
    
    # Registrations
    path('register', views.register, name='register'),
    path('registrations', views.get_registrations, name='get_registrations'),
    path('registrations/approve', views.approve_registration, name='approve_registration'),
    path('registrations/checkin', views.checkin_visitor, name='checkin_visitor'),
    path('registrations/checkout', views.checkout_visitor, name='checkout_visitor'),
    
    # Companies
    path('companies', views.get_companies, name='get_companies'),
    path('companies', views.add_company, name='add_company'),
    path('companies/<int:company_id>', views.delete_company, name='delete_company'),
    
    # Buildings
    path('buildings', views.get_buildings, name='get_buildings'),
    path('buildings', views.add_building, name='add_building'),
    
    # Users
    path('users/login', views.login_user, name='login_user'),
    path('users', views.create_user, name='create_user'),
    
    # Checkouts
    path('checkouts', views.get_checkouts, name='get_checkouts'),
]
