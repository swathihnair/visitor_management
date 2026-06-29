"""
Script to hash existing plain text passwords in the database
Run this ONCE after deploying the security updates
"""
import os
import sys
import django

# Setup Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.hashers import make_password
import httpx
from config.settings import SUPABASE_URL, SUPABASE_ANON_KEY


def get_headers():
    return {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {SUPABASE_ANON_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }


def hash_user_passwords():
    """Hash all plain text passwords in users table"""
    print("Fetching users...")
    
    with httpx.Client() as client:
        # Get all users
        response = client.get(
            f"{SUPABASE_URL}/rest/v1/users",
            headers=get_headers()
        )
        
        if response.status_code == 200:
            users = response.json()
            print(f"Found {len(users)} users")
            
            for user in users:
                # Check if password is already hashed (starts with pbkdf2_sha256$)
                if user['password'].startswith('pbkdf2_sha256$'):
                    print(f"✓ {user['email']}: Already hashed")
                    continue
                
                # Hash the plain text password
                hashed = make_password(user['password'])
                
                # Update in database
                update_response = client.patch(
                    f"{SUPABASE_URL}/rest/v1/users?id=eq.{user['id']}",
                    json={"password": hashed},
                    headers=get_headers()
                )
                
                if update_response.status_code in [200, 204]:
                    print(f"✓ {user['email']}: Password hashed successfully")
                else:
                    print(f"✗ {user['email']}: Failed to update - {update_response.text}")
        else:
            print(f"Failed to fetch users: {response.text}")


def hash_registration_passwords():
    """Hash all plain text passwords in registrations table"""
    print("\nFetching registrations...")
    
    with httpx.Client() as client:
        # Get all registrations
        response = client.get(
            f"{SUPABASE_URL}/rest/v1/registrations",
            headers=get_headers()
        )
        
        if response.status_code == 200:
            registrations = response.json()
            print(f"Found {len(registrations)} registrations")
            
            for reg in registrations:
                if not reg.get('password'):
                    print(f"- {reg.get('email', 'unknown')}: No password field")
                    continue
                    
                # Check if password is already hashed
                if reg['password'].startswith('pbkdf2_sha256$'):
                    print(f"✓ {reg.get('email', 'unknown')}: Already hashed")
                    continue
                
                # Hash the plain text password
                hashed = make_password(reg['password'])
                
                # Update in database
                update_response = client.patch(
                    f"{SUPABASE_URL}/rest/v1/registrations?id=eq.{reg['id']}",
                    json={"password": hashed},
                    headers=get_headers()
                )
                
                if update_response.status_code in [200, 204]:
                    print(f"✓ {reg.get('email', 'unknown')}: Password hashed successfully")
                else:
                    print(f"✗ {reg.get('email', 'unknown')}: Failed to update - {update_response.text}")
        else:
            print(f"Failed to fetch registrations: {response.text}")


if __name__ == "__main__":
    print("=" * 60)
    print("PASSWORD HASHING SCRIPT")
    print("=" * 60)
    print("\nThis script will hash all plain text passwords in the database.")
    print("This should be run ONCE after deploying security updates.")
    print("\nWARNING: Make sure you have a database backup before proceeding!")
    print("=" * 60)
    
    confirm = input("\nDo you want to continue? (yes/no): ")
    
    if confirm.lower() == 'yes':
        print("\nStarting password hashing...\n")
        hash_user_passwords()
        hash_registration_passwords()
        print("\n" + "=" * 60)
        print("PASSWORD HASHING COMPLETE!")
        print("=" * 60)
        print("\nUsers can now login with their same passwords.")
        print("The passwords are now securely hashed in the database.")
    else:
        print("\nOperation cancelled.")
