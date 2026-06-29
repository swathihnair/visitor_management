# Visitor Login Feature - Complete

## Summary of Changes

Added comprehensive visitor account creation and login system with company admin approval workflow.

---

## What Was Implemented

### 1. **Removed Full Name from Login Page** ✅
- Login page now only requires: Email, Password, Role
- Name is fetched from the database after successful login
- Cleaner, simpler login form

### 2. **Added Fields to Registration Form** ✅
Added three new fields to visitor registration:
- **Phone Number** - Contact information
- **Email Address** - For account creation
- **Password** - For future login (minimum 6 characters)

### 3. **Approval-Based Account Creation** ✅
- Visitor registers with email and password
- Account is created but marked as `approved: false`
- Company admin must approve the registration
- Upon approval, visitor account is activated (`approved: true`)
- Only approved visitors can login

---

## Database Changes

### New SQL File: `ADD_VISITOR_ACCOUNTS.sql`

Adds to `registrations` table:
- `phone` - Visitor phone number
- `email` - Visitor email address
- `password` - Visitor password (plain text - hash in production!)
- `account_created` - Boolean flag

Adds to `users` table:
- `approved` - Boolean flag for approval status
- `phone` - User phone number

Run this SQL in Supabase to enable the feature!

---

## User Flow

### Registration Flow:
```
1. Visitor visits /scan-form
2. Fills in:
   - Name
   - Company (dropdown)
   - Phone
   - Email
   - Password
   - Purpose
3. Submits form
4. Registration saved with status: "pending"
5. Visitor receives:
   - Visitor ID
   - Email confirmation
   - Message: "Waiting for approval"
```

### Approval Flow:
```
1. Company Admin logs in
2. Sees pending visitor in dashboard
3. Clicks "Approve"
4. Backend:
   - Creates user account in users table
   - Sets approved = true
   - Generates QR code
   - Updates registration status to "approved"
5. Visitor account is now active
```

### Login Flow:
```
1. Visitor goes to login page (/)
2. Selects role: "Visitor"
3. Enters email and password
4. System checks:
   - Credentials valid?
   - Account approved?
5. If approved: Redirect to /visitor-pass
6. If not approved: Show message "Pending approval"
```

---

## Files Modified

### Frontend Files:

1. **src/components/SignupPage.jsx**
   - Removed "Full Name" field
   - Added "Visitor" role option
   - Updated login logic to check approval status
   - Shows appropriate error messages

2. **src/components/RegistrationForm.tsx**
   - Added phone field
   - Added email field
   - Added password field (with validation)
   - Updated state management
   - Passes new fields to backend

3. **src/components/ThankYou.tsx**
   - Displays email address
   - Shows account creation message
   - Explains approval process
   - Shows login instructions after approval

### Backend Files:

4. **backend/api/views.py**
   - Updated `register()` to save phone, email, password
   - Updated `approve_registration()` to create user account
   - Updated `login_user()` to return approved status
   - Added visitor account creation logic

### Database Files:

5. **ADD_VISITOR_ACCOUNTS.sql** (NEW)
   - Adds columns to registrations table
   - Adds columns to users table
   - Creates indexes for performance

---

## API Changes

### POST /api/register
**New fields accepted:**
```json
{
  "name": "John Doe",
  "company": "TechCorp",
  "purpose": "Visitor",
  "phone": "+1234567890",
  "email": "john@example.com",
  "password": "password123"
}
```

**Returns:**
```json
{
  "message": "Registration submitted. Awaiting approval.",
  "id": 123,
  "status": "pending",
  "email": "john@example.com"
}
```

### POST /api/registrations/approve
**When approving, now creates user account:**
```json
{
  "visitor_id": 123,
  "admin_id": 1,
  "action": "approve"
}
```

**Returns:**
```json
{
  "message": "Visitor approved successfully. Account created - visitor can now login.",
  "qr_code": {...},
  "expiry": "2026-07-22T10:00:00"
}
```

### POST /api/users/login
**New response field:**
```json
{
  "message": "Login successful",
  "user_id": 45,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "visitor",
  "approved": true  // NEW FIELD
}
```

---

## Role Hierarchy

### Before:
- Admin
- Company Admin
- Security

### After:
- Admin
- Company Admin
- Security
- **Visitor** (NEW)

---

## Approval Status Logic

### User Table - `approved` Field:
- **Admin**: Always `true` (or not checked)
- **Company Admin**: Always `true` (or not checked)
- **Security**: Always `true` (or not checked)
- **Visitor**: Starts as `false`, set to `true` when approved

### Login Check:
```javascript
if (role === 'visitor' && !userData.approved) {
  alert('Your account is pending approval');
  return; // Block login
}
```

---

## Security Considerations

⚠️ **Current Implementation:**
- Passwords stored in **plain text**
- No email verification
- No password reset functionality

🔒 **For Production, Add:**
```python
# Use bcrypt or similar
from passlib.hash import bcrypt

# On registration:
hashed = bcrypt.hash(password)

# On login:
if bcrypt.verify(password, user['password']):
    # Allow login
```

---

## Testing Instructions

### 1. Setup Database:
```sql
-- Run in Supabase SQL Editor:
-- 1. SIMPLE_SETUP.sql
-- 2. ADD_APPROVAL_COLUMNS.sql  
-- 3. FIX_APPROVAL_UPDATE.sql
-- 4. CREATE_CHECKOUT_TABLE.sql
-- 5. ADD_VISITOR_ACCOUNTS.sql (NEW)
```

### 2. Test Registration:
1. Go to http://localhost:4321/scan-form
2. Fill in all fields including phone, email, password
3. Submit
4. Note the Visitor ID and email displayed

### 3. Test Approval:
1. Login as Company Admin
2. Go to company-admin dashboard
3. See pending visitor
4. Click "Approve"
5. Check console - should see "Account created"

### 4. Test Visitor Login (Before Approval):
1. Go to http://localhost:4321
2. Select role: "Visitor"
3. Enter email and password
4. Should show: "Pending approval" message

### 5. Test Visitor Login (After Approval):
1. After step 3 above (approval)
2. Go to http://localhost:4321
3. Select role: "Visitor"
4. Enter email and password
5. Should redirect to /visitor-pass page

---

## UI Changes

### Login Page:
```
Before:                  After:
- Full Name             - Email
- Email                 - Password  
- Password              - Role (+ Visitor option)
- Role
```

### Registration Form:
```
Before:                  After:
- Name                  - Name
- Company               - Company (dropdown)
- Purpose               - Phone (NEW)
                        - Email (NEW)
                        - Password (NEW)
                        - Purpose
```

### Thank You Page:
```
Before:                  After:
- Visitor ID            - Visitor ID
- Check Pass button     - Email display (NEW)
                        - Account info (NEW)
                        - Login instructions (NEW)
                        - Check Pass button
```

---

## Future Enhancements

1. **Email Notifications**
   - Send email when account is approved
   - Send QR code via email

2. **Password Reset**
   - "Forgot Password" link
   - Email-based reset flow

3. **Email Verification**
   - Verify email before approval
   - Send verification link

4. **Password Hashing**
   - Use bcrypt or argon2
   - Never store plain text

5. **Visitor Dashboard**
   - Create dedicated visitor dashboard
   - Show visit history
   - Download QR code
   - Update profile

---

## Summary

✅ **Completed:**
- Removed name from login
- Added phone, email, password to registration
- Created approval-based account system
- Visitors can only login after approval
- Backend creates user account on approval
- Frontend shows appropriate messages

🎯 **Result:**
Visitors can now:
1. Register with email/password
2. Wait for company approval
3. Login after approval
4. Access their visitor pass

**System is ready for use!** 🎉
