# Authentication API

JWT-based authentication endpoints.

## Base URL

```
http://localhost:8000/api/v1/auth
```

## Authentication

All endpoints except `/register` and `/login` require authentication.

Include the JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Register

Create a new user account.

### Request

```
POST /api/v1/auth/register
Content-Type: application/json
```

### Body

```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "securepassword",
  "full_name": "John Doe"  // optional
}
```

### Response

```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "johndoe",
  "full_name": "John Doe",
  "is_active": true,
  "is_superuser": false,
  "created_at": "2024-01-01T00:00:00"
}
```

### Status Codes

| Code | Description |
|------|-------------|
| 201 | User created successfully |
| 400 | Email or username already exists |

---

## Login

Authenticate and receive a JWT token.

### Request

```
POST /api/v1/auth/login
Content-Type: application/json
```

### Body

```json
{
  "username": "johndoe",
  "password": "securepassword"
}
```

### Response

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### Status Codes

| Code | Description |
|------|-------------|
| 200 | Login successful |
| 401 | Invalid credentials |

### Using the Token

```javascript
// Store token
localStorage.setItem('access_token', response.access_token);

// Use in API calls
fetch('/api/v1/projects', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
```

---

## Get Current User

Get information about the authenticated user.

### Request

```
GET /api/v1/auth/me
Authorization: Bearer <token>
```

### Response

```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "johndoe",
  "full_name": "John Doe",
  "is_active": true,
  "is_superuser": false,
  "created_at": "2024-01-01T00:00:00"
}
```

### Status Codes

| Code | Description |
|------|-------------|
| 200 | User returned |
| 401 | Not authenticated |
