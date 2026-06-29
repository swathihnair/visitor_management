# API Documentation

## Base URL
- Development: `http://localhost:3001/api`
- With HTTPS: `https://localhost:3001/api`

## Authentication
Most endpoints require JWT token in Authorization header:
```
Authorization: Bearer <access_token>
```

---

## Endpoints

### 1. Authentication

#### POST /users/login
Login user and get JWT tokens.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "visitor"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user_id": 1,
  "name": "John Doe",
  "email": "user@example.com",
  "role": "visitor",
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

**Errors:**
- 401: Invalid credentials
- 403: Account locked
- 404: User not found

---

### 2. CSRF Token

#### GET /csrf
Get CSRF token for form submissions.

**Response:**
```json
{
  "csrfToken": "abc123...",
  "detail": "CSRF cookie set"
}
```

---

### 3. Registration

#### POST /register
Register new visitor.

**Request:**
```json
{
  "name": "John Doe",
  "company": "Tech Corp",
  "purpose": "Visitor",
  "phone": "1234567890",
  "email": "john@example.com",
  "password": "SecurePass123",
  "photo": "base64_image_data"
}
```

**Response:**
```json
{
  "message": "Registration submitted successfully",
  "id": 123,
  "status": "pending",
  "email": "john@example.com"
}
```

**Validation Rules:**
- Email: Valid format
- Password: 8+ chars, uppercase, lowercase, number
- Phone: 10-15 digits
- All fields required except photo

---

### 4. Registrations

#### GET /registrations
Get all visitor registrations.

**Response:**
```json
[
  {
    "id": 1,
    "name": "John Doe",
    "company": "Tech Corp",
    "purpose": "Visitor",
    "status": "pending",
    "email": "john@example.com",
    "phone": "1234567890",
    "qr_code": null,
    "approved_at": null,
    "checked_in_at": null,
    "created_at": "2026-06-23T10:00:00Z"
  }
]
```

---

### 5. Approval

#### POST /registrations/approve
Approve or reject visitor.

**Request:**
```json
{
  "visitor_id": 123,
  "admin_id": 1,
  "action": "approve"
}
```

**Response (Approve):**
```json
{
  "message": "Visitor approved successfully",
  "qr_code": {
    "id": 123,
    "name": "John Doe",
    "company": "Tech Corp",
    "approvedAt": "2026-06-23T10:30:00Z",
    "expiresAt": "2026-06-24T10:30:00Z"
  },
  "expiry": "2026-06-24T10:30:00Z"
}
```

**Actions:**
- `approve`: Generate QR pass
- `reject`: Reject registration

---

### 6. Check-In

#### POST /registrations/checkin
Check in a visitor at security desk.

**Request:**
```json
{
  "visitor_id": 123
}
```

**Response:**
```json
{
  "message": "Check-in successful",
  "visitor_name": "John Doe",
  "company": "Tech Corp"
}
```

**Errors:**
- 400: Not approved or already checked in
- 404: Visitor not found

---

### 7. Check-Out

#### POST /registrations/checkout
Check out a visitor.

**Request:**
```json
{
  "visitor_id": 123
}
```

**Response:**
```json
{
  "message": "Check-out successful",
  "visitor_name": "John Doe",
  "company": "Tech Corp",
  "duration_minutes": 45
}
```

---

### 8. Companies

#### GET /companies
Get all registered companies.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Tech Corp",
    "building": "Main Tower",
    "floor": 5,
    "email": "admin@techcorp.com",
    "created_at": "2026-01-01T00:00:00Z"
  }
]
```

#### POST /companies
Add new company.

**Request:**
```json
{
  "name": "New Company",
  "building": "Building A",
  "floor": 3,
  "email": "admin@newco.com",
  "password": "admin123"
}
```

---

## Error Responses

All errors follow this format:
```json
{
  "detail": "Error message here"
}
```

### HTTP Status Codes
- 200: Success
- 201: Created
- 400: Bad Request (validation error)
- 401: Unauthorized (auth required)
- 403: Forbidden (no permission)
- 404: Not Found
- 429: Too Many Requests (rate limited)
- 500: Internal Server Error

---

## Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| /users/login | 5 requests | 1 minute |
| /register | 10 requests | 1 hour |
| Other endpoints | No limit | - |

**Exceeding limit returns:**
```json
{
  "detail": "Rate limit exceeded. Try again later."
}
```

---

## Example Usage

### Using curl:
```bash
# Login
curl -X POST http://localhost:3001/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@system.com","password":"admin123","role":"admin"}'

# Get registrations (with JWT)
curl http://localhost:3001/api/registrations \
  -H "Authorization: Bearer <token>"
```

### Using JavaScript:
```javascript
// Login
const response = await fetch('http://localhost:3001/api/users/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@system.com',
    password: 'admin123',
    role: 'admin'
  })
});
const data = await response.json();
const token = data.access_token;

// Get registrations
const visitors = await fetch('http://localhost:3001/api/registrations', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```
