# Security Updates Deployment Guide

## Changes Made ✅

### 1. Password Hashing
- All passwords now hashed using Django's `pbkdf2_sha256` algorithm
- Plain text passwords are no longer stored

### 2. Input Validation
- Email format validation
- Password strength requirements (8+ chars, uppercase, lowercase, number)
- Phone number validation
- SQL injection prevention via input sanitization

### 3. Rate Limiting
- Login endpoint: 5 attempts per minute per IP
- Registration endpoint: 10 attempts per hour per IP

### 4. JWT Authentication
- Access tokens expire after 1 hour
- Refresh tokens expire after 7 days
- Tokens rotate on refresh

### 5. CORS Security
- Restricted to localhost:4321 (update for production)
- Credentials allowed for authenticated requests

### 6. Additional Security Headers
- XSS protection enabled
- Content type sniffing disabled
- Clickjacking protection (X-Frame-Options: DENY)
- HTTP-only cookies for sessions

### 7. Logging
- Failed login attempts logged
- Registration events logged
- Sensitive data (passwords) NOT logged

## Deployment Steps

### Step 1: Install New Packages

```batch
cd backend
backend\INSTALL_SECURITY_PACKAGES.bat
```

This installs:
- `djangorestframework-simplejwt` - JWT authentication
- `django-ratelimit` - Rate limiting

### Step 2: Hash Existing Passwords

**IMPORTANT**: Make a database backup first!

```batch
cd backend
python hash_passwords.py
```

When prompted, type `yes` to continue.

This will:
- Convert all plain text passwords to hashes
- Update both `users` and `registrations` tables
- Skip already-hashed passwords

### Step 3: Restart Backend

```batch
START_DJANGO.bat
```

### Step 4: Test the System

1. **Test Registration**:
   - Try weak password (should fail)
   - Try invalid email (should fail)
   - Try valid registration (should succeed)

2. **Test Login**:
   - Try wrong password 6 times (should rate limit after 5)
   - Try correct credentials (should work)
   - Check JWT tokens in response

3. **Test Existing Users**:
   - Admin: admin@system.com / admin123
   - Security: security@system.com / security123
   - Existing visitors should still work

## Password Requirements

New passwords must have:
- ✅ Minimum 8 characters
- ✅ At least one uppercase letter
- ✅ At least one lowercase letter  
- ✅ At least one number

## What Happens to Existing Users?

### Option A: Hash their passwords (DONE by hash_passwords.py)
- Users keep their same passwords
- Passwords are now securely hashed
- Users can login normally

### Option B: Reset all passwords (Production recommended)
- Delete all users from database
- Users re-register with new secure passwords
- More secure for production launch

## Production Checklist

Before going to production:

### Environment Variables
```env
DEBUG=False
SECRET_KEY=<generate-new-random-key>
SUPABASE_URL=<your-supabase-url>
SUPABASE_ANON_KEY=<your-anon-key>
ALLOWED_HOSTS=yourdomain.com
```

### Django Settings
Update `backend/config/settings.py`:

```python
# Production settings
DEBUG = False
ALLOWED_HOSTS = ['yourdomain.com', 'www.yourdomain.com']

# HTTPS Settings
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'

# CORS - Update to your production frontend URL
CORS_ALLOWED_ORIGINS = [
    "https://yourdomain.com",
]

# HSTS
SECURE_HSTS_SECONDS = 31536000  # 1 year
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
```

### SSL Certificate
- Obtain SSL certificate (Let's Encrypt recommended)
- Configure your web server (nginx/Apache) for HTTPS
- Redirect all HTTP traffic to HTTPS

### Database
- Enable Supabase RLS (Row Level Security) policies
- Use service role key on backend instead of anon key
- Regular backups scheduled

### Monitoring
- Set up error tracking (Sentry recommended)
- Monitor failed login attempts
- Set up alerts for suspicious activity

### Web Application Firewall
- Consider Cloudflare or AWS WAF
- Protection against DDoS attacks
- Additional rate limiting at edge

## Testing Rate Limiting

### Test Login Rate Limit (5/minute):
```bash
# Try 6 login attempts rapidly
# The 6th should fail with "Too Many Requests"
for i in {1..6}; do
  curl -X POST http://localhost:3001/api/users/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrong","role":"visitor"}'
  echo ""
done
```

### Test Registration Rate Limit (10/hour):
Try registering 11 times within an hour. The 11th should be blocked.

## Troubleshooting

### "Invalid credentials" but password is correct
- Run `python hash_passwords.py` again
- Check if password in database starts with `pbkdf2_sha256$`

### "Too Many Requests" immediately
- Django cache might have old rate limit data
- Restart Django backend
- Wait a few minutes for rate limit to reset

### JWT tokens not working
- Check if `rest_framework_simplejwt` is installed
- Verify `SIMPLE_JWT` settings in settings.py
- Check frontend is sending Bearer token in headers

### CORS errors
- Update `CORS_ALLOWED_ORIGINS` in settings.py
- Make sure frontend URL is included
- Check browser console for exact error

## Rollback Plan

If something goes wrong:

1. **Restore database backup**
2. **Revert code changes**:
   ```batch
   git checkout HEAD~1
   ```
3. **Restart backend**

## Support

For issues or questions:
1. Check SECURITY_VULNERABILITIES.md for known issues
2. Review Django logs in backend console
3. Check Supabase logs for database errors

## Next Steps

After deployment:
1. Monitor logs for 24 hours
2. Test all user flows
3. Schedule security audit
4. Plan for regular updates
5. Consider adding 2FA (Two-Factor Authentication)
