# Authentication

FreeScrum uses JWT-based authentication for secure user sessions.

## Features

- User registration with email, username, and password
- Login with username and password
- JWT token-based session management
- Persistent sessions (token stored in localStorage)
- Automatic session restoration on page reload

## How to Use

### Registration

1. Navigate to `/register`
2. Fill in the registration form:
   - Email address (must be unique)
   - Username (must be unique)
   - Password
   - Full name (optional)
3. Click "Create Account"
4. You'll be automatically logged in and redirected to the dashboard

### Login

1. Navigate to `/login`
2. Enter your username and password
3. Click "Sign In"
4. Upon success, you'll be redirected to the dashboard
5. Your session persists across page reloads

### Session Management

- Token is stored in browser localStorage
- Automatic session validation on page load
- Loading state shown while verifying session
- Automatic redirect to login if session is invalid

## User Data

| Field | Type | Description |
|-------|------|-------------|
| id | integer | Unique user identifier |
| email | string | User's email address |
| username | string | Unique username for login |
| full_name | string | Display name (optional) |
| is_active | boolean | Account status |
| is_superuser | boolean | Admin privileges |
| created_at | datetime | Account creation timestamp |

## Security

- Passwords are hashed using bcrypt
- JWT tokens expire after 30 minutes (configurable)
- Tokens are validated on each API request
- Only authenticated users can access protected endpoints

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Create new account |
| POST | `/api/v1/auth/login` | Authenticate user |
| GET | `/api/v1/auth/me` | Get current user info |

See [Authentication API](api/auth.md) for detailed endpoint documentation.
