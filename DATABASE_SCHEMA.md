# Database Schema Documentation

## Database: Supabase (PostgreSQL)

---

## Tables

### 1. users
Stores all system users (Admin, Security, Company Admin, Visitor).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PRIMARY KEY | Auto-increment user ID |
| name | TEXT | NOT NULL | Full name |
| email | TEXT | UNIQUE, NOT NULL | Email address |
| password | TEXT | NOT NULL | Hashed password (pbkdf2_sha256) |
| role | TEXT | NOT NULL | admin/security/company-admin/visitor |
| company_id | INTEGER | NULLABLE | Foreign key to companies |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Registration timestamp |

**Indexes:**
- PRIMARY KEY on id
- UNIQUE INDEX on email

---

### 2. companies
Registered companies/organizations.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PRIMARY KEY | Company ID |
| name | TEXT | NOT NULL | Company name |
| building | TEXT | NOT NULL | Building name/location |
| floor | INTEGER | NOT NULL | Floor number |
| email | TEXT | NULLABLE | Company contact email |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Registration date |

**Indexes:**
- PRIMARY KEY on id

---

### 3. registrations
Visitor registration and approval records.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PRIMARY KEY | Registration ID |
| name | TEXT | NOT NULL | Visitor name |
| company | TEXT | NOT NULL | Visiting company |
| purpose | TEXT | NOT NULL | Visit purpose |
| phone | TEXT | NULLABLE | Phone number |
| email | TEXT | NULLABLE | Email address |
| password | TEXT | NULLABLE | Hashed password (for login) |
| photo | TEXT | NULLABLE | Base64 photo data |
| status | TEXT | DEFAULT 'pending' | pending/approved/rejected |
| qr_code | TEXT | NULLABLE | JSON QR code data |
| qr_expiry | TIMESTAMPTZ | NULLABLE | QR code expiration |
| approved_by | INTEGER | NULLABLE | Admin user ID |
| approved_at | TIMESTAMPTZ | NULLABLE | Approval timestamp |
| checked_in_at | TIMESTAMPTZ | NULLABLE | Check-in timestamp |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Registration time |

**Indexes:**
- PRIMARY KEY on id
- INDEX on status
- INDEX on email

---

### 4. checkouts
Visitor check-out history.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PRIMARY KEY | Checkout ID |
| visitor_id | INTEGER | NOT NULL | Registration ID |
| visitor_name | TEXT | NOT NULL | Visitor name |
| company | TEXT | NOT NULL | Company visited |
| purpose | TEXT | NULLABLE | Visit purpose |
| checked_in_at | TIMESTAMPTZ | NOT NULL | Check-in time |
| checked_out_at | TIMESTAMPTZ | DEFAULT NOW() | Check-out time |
| duration_minutes | INTEGER | NOT NULL | Visit duration |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation |

**Indexes:**
- PRIMARY KEY on id
- INDEX on visitor_id
- INDEX on checked_out_at

---

### 5. audit_logs
Complete audit trail of all system actions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PRIMARY KEY | Log entry ID |
| user_id | INTEGER | NULLABLE | User performing action |
| user_email | TEXT | NULLABLE | User email |
| user_role | TEXT | NULLABLE | User role |
| action | TEXT | NOT NULL | Action performed |
| resource | TEXT | NULLABLE | Resource type affected |
| resource_id | INTEGER | NULLABLE | Resource ID |
| ip_address | TEXT | NULLABLE | Client IP address |
| user_agent | TEXT | NULLABLE | Browser/client info |
| status | TEXT | DEFAULT 'success' | success/failed/denied |
| details | JSONB | NULLABLE | Additional details |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Action timestamp |

**Indexes:**
- PRIMARY KEY on id
- INDEX on user_id
- INDEX on user_email
- INDEX on action
- INDEX on created_at (DESC)

---

### 6. failed_login_attempts
Tracks failed login attempts for account lockout.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PRIMARY KEY | Attempt ID |
| email | TEXT | NOT NULL | Email attempted |
| ip_address | TEXT | NULLABLE | Source IP |
| attempt_time | TIMESTAMPTZ | DEFAULT NOW() | Attempt timestamp |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation |

**Indexes:**
- PRIMARY KEY on id
- INDEX on email
- INDEX on attempt_time (DESC)

---

### 7. account_locks
Active account lockouts.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PRIMARY KEY | Lock ID |
| email | TEXT | UNIQUE, NOT NULL | Locked email |
| locked_at | TIMESTAMPTZ | DEFAULT NOW() | Lock start time |
| unlock_at | TIMESTAMPTZ | NOT NULL | Lock expiry time |
| failed_attempts | INTEGER | DEFAULT 0 | Number of attempts |
| reason | TEXT | NULLABLE | Lock reason |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation |

**Indexes:**
- PRIMARY KEY on id
- UNIQUE INDEX on email
- INDEX on unlock_at

---

### 8. notifications
User notifications (future use).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PRIMARY KEY | Notification ID |
| user_id | INTEGER | NULLABLE | Target user |
| visitor_name | TEXT | NOT NULL | Related visitor |
| visitor_company | TEXT | NOT NULL | Related company |
| message | TEXT | NOT NULL | Notification text |
| is_read | BOOLEAN | DEFAULT FALSE | Read status |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Creation time |

**Indexes:**
- PRIMARY KEY on id
- INDEX on user_id

---

## Relationships

```
users
  └── company_id → companies.id
  
registrations
  └── approved_by → users.id
  
checkouts
  └── visitor_id → registrations.id
  
audit_logs
  └── user_id → users.id
  └── resource_id → (various tables)
```

---

## Row Level Security (RLS)

All tables have RLS enabled with policies for anon role:
```sql
CREATE POLICY "Allow all operations" ON table_name
  FOR ALL TO anon USING (true) WITH CHECK (true);
```

**⚠️ For Production:**
- Restrict RLS policies by role
- Use service role key on backend
- Limit anon key to read-only operations

---

## Sample Queries

### Get all visitors for a company:
```sql
SELECT * FROM registrations 
WHERE company = 'Tech Corp' 
ORDER BY created_at DESC;
```

### Get checked-in visitors:
```sql
SELECT * FROM registrations 
WHERE checked_in_at IS NOT NULL 
AND status = 'approved';
```

### Audit log for user actions:
```sql
SELECT action, resource, status, created_at 
FROM audit_logs 
WHERE user_email = 'admin@system.com'
ORDER BY created_at DESC;
```

### Failed login attempts:
```sql
SELECT email, COUNT(*) as attempts
FROM failed_login_attempts
WHERE attempt_time > NOW() - INTERVAL '30 minutes'
GROUP BY email
HAVING COUNT(*) >= 5;
```

### Active account locks:
```sql
SELECT email, locked_at, unlock_at, reason
FROM account_locks
WHERE unlock_at > NOW();
```
