"""
Generate self-signed SSL certificates for local development
Run this once to create certificates for HTTPS
"""
import os
import subprocess
import sys

def generate_certificate():
    """Generate self-signed SSL certificate for localhost"""
    
    cert_dir = os.path.join(os.path.dirname(__file__), 'ssl_certs')
    
    # Create directory if it doesn't exist
    if not os.path.exists(cert_dir):
        os.makedirs(cert_dir)
        print(f"✓ Created directory: {cert_dir}")
    
    cert_file = os.path.join(cert_dir, 'localhost.crt')
    key_file = os.path.join(cert_dir, 'localhost.key')
    
    # Check if certificates already exist
    if os.path.exists(cert_file) and os.path.exists(key_file):
        print("✓ SSL certificates already exist!")
        print(f"  Certificate: {cert_file}")
        print(f"  Key: {key_file}")
        return True
    
    print("Generating self-signed SSL certificate...")
    print("This certificate is for LOCAL DEVELOPMENT ONLY\n")
    
    try:
        # OpenSSL command to generate self-signed certificate
        cmd = [
            'openssl', 'req', '-x509',
            '-newkey', 'rsa:4096',
            '-keyout', key_file,
            '-out', cert_file,
            '-days', '365',
            '-nodes',
            '-subj', '/CN=localhost'
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            print("✓ SSL certificate generated successfully!")
            print(f"  Certificate: {cert_file}")
            print(f"  Key: {key_file}")
            print("\n⚠️  Your browser will show a security warning.")
            print("   This is normal for self-signed certificates.")
            print("   Click 'Advanced' → 'Proceed to localhost' to continue.\n")
            return True
        else:
            print(f"✗ Error generating certificate: {result.stderr}")
            return False
            
    except FileNotFoundError:
        print("✗ OpenSSL not found!")
        print("\nPlease install OpenSSL:")
        print("  Windows: choco install openssl")
        print("  Or download from: https://slproweb.com/products/Win32OpenSSL.html")
        print("  Mac: brew install openssl")
        print("  Linux: sudo apt-get install openssl")
        return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False


if __name__ == '__main__':
    print("=" * 60)
    print("SSL Certificate Generator for Local Development")
    print("=" * 60)
    print()
    
    if generate_certificate():
        print("\n" + "=" * 60)
        print("SUCCESS! You can now run Django with HTTPS")
        print("=" * 60)
        print("\nTo start Django with HTTPS:")
        print("  python manage.py runserver_plus --cert-file ssl_certs/localhost.crt --key-file ssl_certs/localhost.key")
        print("\nOr use the START_DJANGO_HTTPS.bat script")
        sys.exit(0)
    else:
        print("\n" + "=" * 60)
        print("FAILED to generate certificate")
        print("=" * 60)
        sys.exit(1)
