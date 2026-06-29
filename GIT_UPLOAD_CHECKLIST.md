# ✅ Git Upload Checklist

## Before Uploading to Git

### 🔴 CRITICAL - Must Do First

- [ ] **Remove `.env` file from backend**
  ```bash
  # Check if .env is in git
  git status | grep .env
  
  # If it shows up, it's being tracked!
  # Remove it:
  git rm --cached backend/.env
  ```

- [ ] **Verify `.gitignore` is working**
  ```bash
  # Check what will be committed
  git status
  
  # Should NOT see:
  # - backend/.env
  # - backend/venv/
  # - node_modules/
  # - __pycache__/
  # - *.pyc files
  # - ssl_certs/
  ```

- [ ] **Remove sensitive data from files**
  - Check all files for passwords
  - Check for API keys
  - Check for private keys
  - Search for: `password`, `secret`, `key`, `token`

- [ ] **Clean up temporary files**
  ```bash
  # Remove any backup files
  rm -f *.backup
  rm -f *.tmp
  
  # Remove test databases
  rm -f backend/db.sqlite3
  ```

### 🟡 Important - Should Do

- [ ] **Review default credentials in docs**
  - Make sure README says to change passwords
  - Consider removing actual passwords, just say "default123"

- [ ] **Update Supabase references**
  - Replace actual Supabase URL with placeholder
  - Replace actual keys with "your-key-here"

- [ ] **Check SQL files**
  - Ensure no actual user data in SQL files
  - Only default/example data should be present

- [ ] **Update documentation links**
  - Replace "your-repo" with actual repo URL
  - Update GitHub username references

- [ ] **Add LICENSE file**
  ```bash
  # Create LICENSE file with MIT or your chosen license
  ```

### 🟢 Nice to Have

- [ ] **Add screenshots**
  - Homepage
  - Dashboard views
  - Security dashboard
  - Visitor pass

- [ ] **Create demo video/GIF**
  - Show complete flow
  - Upload to repo or link to YouTube

- [ ] **Verify all documentation**
  - All links work
  - No broken references
  - All code examples are correct

- [ ] **Add badges to README**
  - Build status
  - Test coverage
  - Dependencies status

## Git Commands to Upload

### First Time Setup

```bash
# 1. Initialize git (if not already done)
git init

# 2. Add all files
git add .

# 3. Check what will be committed
git status

# 4. Verify .env is NOT listed!
# If you see .env, STOP and fix .gitignore

# 5. Make initial commit
git commit -m "Initial commit: Visitor Management System v1.0.0"

# 6. Create repository on GitHub
# - Go to github.com
# - Click "New repository"
# - Name: visitor-management-system
# - Don't initialize with README (you already have one)

# 7. Add remote
git remote add origin https://github.com/YOUR-USERNAME/visitor-management-system.git

# 8. Push to GitHub
git branch -M main
git push -u origin main
```

### If You Already Have Git

```bash
# 1. Check current status
git status

# 2. Remove any sensitive files from tracking
git rm --cached backend/.env
git rm --cached -r backend/venv/
git rm --cached -r node_modules/

# 3. Add .gitignore
git add .gitignore

# 4. Commit .gitignore first
git commit -m "Add .gitignore for sensitive files"

# 5. Add everything else
git add .

# 6. Commit
git commit -m "Add visitor management system"

# 7. Push
git push origin main
```

## Verification After Upload

### On GitHub, check:

- [ ] **No `.env` file visible**
- [ ] **No `venv/` folder**
- [ ] **No `node_modules/`**
- [ ] **No `__pycache__/`**
- [ ] **No SSL certificates**
- [ ] **README displays correctly**
- [ ] **All documentation links work**

### Test Clone

```bash
# Clone to a different folder
cd /tmp
git clone https://github.com/YOUR-USERNAME/visitor-management-system.git
cd visitor-management-system

# Verify sensitive files are NOT present
ls backend/.env  # Should NOT exist
ls backend/venv/  # Should NOT exist

# Verify .env.example exists
ls backend/.env.example  # Should exist

# Try to follow README setup
# Make sure all steps work
```

## If You Accidentally Committed Sensitive Data

### Remove file from Git history

```bash
# Remove .env from all history
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch backend/.env" \
  --prune-empty --tag-name-filter cat -- --all

# Force push to update remote
git push origin --force --all

# Important: Rotate all secrets!
# - Generate new Django SECRET_KEY
# - Get new Supabase keys
# - Change all passwords
```

### Alternative: Use BFG Repo-Cleaner

```bash
# Install BFG
# Download from: https://rtyley.github.io/bfg-repo-cleaner/

# Remove .env files
java -jar bfg.jar --delete-files .env

# Clean up
git reflog expire --expire=now --all
git gc --prune=now --aggressive

# Force push
git push origin --force --all
```

## Post-Upload Tasks

- [ ] **Add collaborators** (if team project)
- [ ] **Set up branch protection** (for main branch)
- [ ] **Enable GitHub Actions** (optional CI/CD)
- [ ] **Add project to GitHub Topics**:
  - visitor-management
  - django
  - astro
  - security
  - qr-code
  - rbac

- [ ] **Create GitHub Issues** for known todos
- [ ] **Set up GitHub Discussions** (for Q&A)
- [ ] **Add repository description and website**

## Security Warning ⚠️

**Never commit these files:**
- `.env` files with real credentials
- `venv/` or `node_modules/`
- SSL certificates (`.crt`, `.key`, `.pem`)
- Database files (`*.sqlite3`)
- Log files with sensitive data
- Any file with actual passwords or API keys

**If you committed sensitive data:**
1. Remove it from Git history (see above)
2. **Immediately rotate all secrets!**
3. Change all passwords
4. Generate new API keys
5. Consider making repo private temporarily

## Final Check

Run this command before pushing:

```bash
# Search for potential secrets
grep -r "password.*=" backend/ --exclude-dir=venv
grep -r "secret.*=" backend/ --exclude-dir=venv
grep -r "key.*=" backend/ --exclude-dir=venv

# Should only find .env.example and comments
```

## Ready to Upload?

If you checked all critical items:

✅ `.env` not in git  
✅ `.gitignore` working  
✅ No sensitive data in files  
✅ Documentation updated  
✅ README looks good  

**You're ready to push to GitHub! 🚀**

```bash
git push origin main
```
