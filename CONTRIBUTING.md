# Contributing to Visitor Management System

Thank you for considering contributing to this project! We welcome contributions from everyone.

## 🤝 How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:
- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Your environment (OS, Python version, Node version)
- Screenshots if applicable

### Suggesting Features

We love new ideas! Create an issue with:
- Clear description of the feature
- Why it would be useful
- How it might work
- Any examples from other systems

### Submitting Code

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub
   git clone https://github.com/YOUR-USERNAME/visitor-management-system.git
   cd visitor-management-system
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make your changes**
   - Write clean, readable code
   - Follow existing code style
   - Add comments where needed
   - Update documentation if needed

4. **Test your changes**
   ```bash
   # Backend tests (if you add them)
   cd backend
   python manage.py test
   
   # Frontend tests (if you add them)
   npm run test
   
   # Manual testing
   # - Start backend and frontend
   # - Test all affected features
   # - Check for console errors
   ```

5. **Commit your changes**
   ```bash
   git add .
   git commit -m "Add amazing feature"
   ```

6. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```

7. **Create a Pull Request**
   - Go to your fork on GitHub
   - Click "Compare & pull request"
   - Fill in the PR template
   - Link any related issues

## 📝 Code Style Guidelines

### Python (Backend)

Follow PEP 8:
```python
# Good
def check_visitor_status(visitor_id: int) -> dict:
    """Check if visitor is currently checked in."""
    visitor = get_visitor(visitor_id)
    return {
        "status": visitor.check_status,
        "checked_in_at": visitor.checked_in_at
    }

# Bad
def checkVisitorStatus(visitorId):
    v=getVisitor(visitorId)
    return {"status":v.check_status,"checked_in_at":v.checked_in_at}
```

- Use descriptive variable names
- Add docstrings to functions
- Type hints are appreciated
- Keep functions focused and small

### JavaScript/TypeScript (Frontend)

```typescript
// Good
const CheckInButton: React.FC<{ visitorId: number }> = ({ visitorId }) => {
  const handleCheckIn = async () => {
    try {
      const response = await fetch(`/api/check-in/${visitorId}`, {
        method: 'POST'
      });
      // Handle response
    } catch (error) {
      console.error('Check-in failed:', error);
    }
  };
  
  return <button onClick={handleCheckIn}>Check In</button>;
};

// Bad
const CheckInButton = ({ visitorId }) => {
  const handleCheckIn = async () => {
    fetch(`/api/check-in/${visitorId}`, { method: 'POST' })
      .then(r => console.log(r))
      .catch(e => console.log(e));
  };
  return <button onClick={handleCheckIn}>Check In</button>;
};
```

- Use TypeScript when possible
- Proper error handling
- Meaningful component names
- Extract reusable logic

### Commit Messages

Use conventional commits:

```
feat: add visitor export to CSV
fix: resolve check-in time zone issue
docs: update RBAC setup guide
style: format security dashboard
refactor: simplify authentication flow
test: add tests for approval workflow
chore: update dependencies
```

## 🔒 Security

### Reporting Security Issues

**Do NOT create public issues for security vulnerabilities!**

Instead, email the maintainers directly (if email is provided) or create a private security advisory on GitHub.

### Security Guidelines

- Never commit `.env` files
- Never commit passwords or API keys
- Always hash passwords before storage
- Validate all user input
- Use parameterized queries
- Follow OWASP guidelines

## 🧪 Testing

### Manual Testing Checklist

When adding features, test:
- [ ] Happy path (normal usage)
- [ ] Edge cases (empty inputs, max values)
- [ ] Error handling (network errors, invalid data)
- [ ] Different user roles
- [ ] Mobile responsive design
- [ ] Browser compatibility

### Adding Automated Tests

We welcome test contributions!

Backend (Django):
```python
# backend/api/tests.py
from django.test import TestCase

class VisitorTestCase(TestCase):
    def test_visitor_registration(self):
        response = self.client.post('/api/register', {
            'email': 'test@example.com',
            'password': 'Test123!',
            # ...
        })
        self.assertEqual(response.status_code, 200)
```

Frontend (if you set up testing):
```typescript
// src/components/__tests__/RegistrationForm.test.tsx
import { render, screen } from '@testing-library/react';
import RegistrationForm from '../RegistrationForm';

test('renders registration form', () => {
  render(<RegistrationForm />);
  expect(screen.getByText(/Register/i)).toBeInTheDocument();
});
```

## 📚 Documentation

When changing functionality:
- Update relevant `.md` files
- Add code comments
- Update API documentation
- Add examples if needed

## 🎯 Good First Issues

Looking for where to start? Check issues labeled:
- `good first issue`
- `documentation`
- `help wanted`

Some ideas:
- Add input validation improvements
- Improve error messages
- Add loading spinners
- Write tests
- Improve documentation
- Add translations
- Accessibility improvements

## 🚫 What We Don't Accept

- Breaking changes without discussion
- Code that doesn't follow style guidelines
- Features without documentation
- Changes that reduce security
- Unnecessary dependencies
- Code without proper error handling

## 💬 Questions?

- Create a discussion on GitHub
- Check existing issues and PRs
- Review project documentation

## 📜 Code of Conduct

### Our Standards

- Be respectful and inclusive
- Accept constructive criticism
- Focus on what's best for the project
- Show empathy towards others

### Unacceptable Behavior

- Harassment or discrimination
- Trolling or insulting comments
- Publishing others' private information
- Any unprofessional conduct

## 🙏 Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Credited in their PRs

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing! 🎉
