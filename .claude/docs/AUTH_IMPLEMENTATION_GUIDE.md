# Authentication Implementation Guide

## Overview

This API uses a **hybrid token approach** optimized for both **mobile apps** and **web applications**.

## Token Strategy

### Response Format

All authentication endpoints (`/register`, `/login`, `/refresh`) return **both tokens**:

```json
{
  "success": true,
  "data": {
    "user": { /* user object */ },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "7b07cf0e-2d9b-4695-9233-f80a3729d27e"
  }
}
```

### Token Details

| Token | Location | Lifespan | Purpose |
|-------|----------|----------|---------|
| **Access Token** | Response body + Client storage | 15 minutes | API authentication |
| **Refresh Token** | Response body + HTTP-only cookie | 7 days | Get new access tokens |

---

## For Mobile Apps (React Native, Flutter, iOS, Android)

### 1. Registration/Login

```javascript
// Example: React Native
const response = await fetch('http://localhost:4000/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePass123!'
  })
});

const { data } = await response.json();
const { accessToken, refreshToken, user } = data;

// Store tokens securely
await SecureStore.setItemAsync('accessToken', accessToken);
await SecureStore.setItemAsync('refreshToken', refreshToken);
```

### 2. Making Authenticated Requests

```javascript
const accessToken = await SecureStore.getItemAsync('accessToken');

const response = await fetch('http://localhost:4000/api/v1/auth/me', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});
```

### 3. Token Refresh

```javascript
const refreshToken = await SecureStore.getItemAsync('refreshToken');

const response = await fetch('http://localhost:4000/api/v1/auth/refresh', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ refreshToken })
});

const { data } = await response.json();
await SecureStore.setItemAsync('accessToken', data.accessToken);
await SecureStore.setItemAsync('refreshToken', data.refreshToken);
```

### 4. Logout

```javascript
const refreshToken = await SecureStore.getItemAsync('refreshToken');

await fetch('http://localhost:4000/api/v1/auth/logout', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ refreshToken })
});

// Clear local storage
await SecureStore.deleteItemAsync('accessToken');
await SecureStore.deleteItemAsync('refreshToken');
```

---

## For Web Applications (React, Vue, Angular)

### 1. Registration/Login

```javascript
// Example: React with fetch
const response = await fetch('http://localhost:4000/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include', // Important: sends/receives cookies
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePass123!'
  })
});

const { data } = await response.json();
const { accessToken, user } = data;

// Store access token (in-memory is most secure)
sessionStorage.setItem('accessToken', accessToken);
// Note: refreshToken is automatically stored in HTTP-only cookie
```

### 2. Making Authenticated Requests

```javascript
const accessToken = sessionStorage.getItem('accessToken');

const response = await fetch('http://localhost:4000/api/v1/auth/me', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  },
  credentials: 'include' // Include cookies
});
```

### 3. Token Refresh

```javascript
// Refresh token is sent automatically via cookie
const response = await fetch('http://localhost:4000/api/v1/auth/refresh', {
  method: 'POST',
  credentials: 'include' // Sends refresh token cookie
});

const { data } = await response.json();
sessionStorage.setItem('accessToken', data.accessToken);
// New refresh token automatically updated in cookie
```

### 4. Automatic Refresh with Axios Interceptor

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:4000/api/v1',
  withCredentials: true // Include cookies
});

// Response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Refresh token
        const { data } = await axios.post(
          'http://localhost:4000/api/v1/auth/refresh',
          {}, // Empty body, refreshToken is in cookie
          { withCredentials: true }
        );

        // Update access token
        sessionStorage.setItem('accessToken', data.data.accessToken);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        sessionStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Request interceptor to add access token
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
```

### 5. Logout

```javascript
await fetch('http://localhost:4000/api/v1/auth/logout', {
  method: 'POST',
  credentials: 'include' // Sends refresh token cookie
});

// Clear access token
sessionStorage.clear();
// Refresh token cookie is cleared by server
```

---

## Security Best Practices

### Mobile Apps

1. ✅ **Use Secure Storage**
   - iOS: Keychain
   - Android: KeyStore
   - React Native: `expo-secure-store` or `react-native-keychain`

2. ✅ **Never log tokens**
   - Don't use `console.log()` with tokens in production

3. ✅ **Implement token refresh before expiry**
   - Refresh 1-2 minutes before expiry (13-14 min for 15 min tokens)

4. ✅ **Clear tokens on logout**
   - Delete from secure storage completely

### Web Applications

1. ✅ **Store access token securely**
   - **Best**: In-memory (React state/context) - Most secure, lost on refresh
   - **Good**: SessionStorage - Cleared on tab close
   - **Avoid**: LocalStorage - Persists across sessions

2. ✅ **Use HTTP-only cookies for refresh tokens**
   - Already implemented automatically
   - JavaScript cannot access these cookies (XSS protection)

3. ✅ **Always use `credentials: 'include'`**
   - Required for cookies to work with CORS

4. ✅ **Implement automatic refresh**
   - Use interceptors (shown above)
   - Refresh before expiry

5. ✅ **Clear tokens on logout**
   - Clear sessionStorage/localStorage
   - Server clears cookies automatically

---

## Token Expiration Times

- **Access Token**: 15 minutes
- **Refresh Token**: 7 days

After 7 days, users must login again.

---

## Example: Complete React Login Component

```javascript
import { useState } from 'react';
import api from './api'; // Axios instance with interceptors

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const { data } = await api.post('/auth/login', {
        email,
        password
      });

      // Store access token
      sessionStorage.setItem('accessToken', data.data.accessToken);

      // Refresh token automatically stored in HTTP-only cookie

      // Redirect to dashboard
      window.location.href = '/dashboard';
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <form onSubmit={handleLogin}>
      {error && <div className="error">{error}</div>}

      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />

      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />

      <button type="submit">Login</button>
    </form>
  );
}
```

---

## API Endpoints

### POST /api/v1/auth/register
Register a new user account

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "user": { /* user object */ },
    "accessToken": "eyJhbG...",
    "refreshToken": "7b07cf0e..."
  }
}
```

### POST /api/v1/auth/login
Authenticate user

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { /* user object */ },
    "accessToken": "eyJhbG...",
    "refreshToken": "7b07cf0e..."
  }
}
```

### POST /api/v1/auth/refresh
Get new access token

**Request (Mobile):**
```json
{
  "refreshToken": "7b07cf0e-2d9b-4695-9233-f80a3729d27e"
}
```

**Request (Web):**
```json
{}
```
*Note: Refresh token sent automatically via HTTP-only cookie*

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbG...",
    "refreshToken": "7b07cf0e..."
  }
}
```

### POST /api/v1/auth/logout
Invalidate refresh token

**Request (Mobile):**
```json
{
  "refreshToken": "7b07cf0e-2d9b-4695-9233-f80a3729d27e"
}
```

**Request (Web):**
```json
{}
```
*Note: Refresh token sent automatically via HTTP-only cookie*

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### GET /api/v1/auth/me
Get current authenticated user

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "69f4d8ffe6e3572a2b83cdf1",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "tenant_admin"
    }
  }
}
```

---

## Troubleshooting

### Issue: "Refresh token is required"

**Mobile:** Make sure you're sending refreshToken in request body
```javascript
{ refreshToken: storedRefreshToken }
```

**Web:** Make sure you're sending cookies
```javascript
{ credentials: 'include' }
```

### Issue: "Not authenticated" or 401 errors

**Solution:**
1. Check access token is valid and not expired
2. Verify Authorization header format: `Bearer <token>`
3. Implement automatic refresh before token expires

### Issue: CORS errors with cookies

**Solution:** Both frontend and backend must be configured:

**Backend** (already configured):
```javascript
cors({
  origin: 'http://localhost:3001', // Your frontend URL
  credentials: true
})
```

**Frontend:**
```javascript
{ credentials: 'include' }
```

---

## Summary

✅ **Mobile Apps**: Get both tokens from response, store securely, send refreshToken in body
✅ **Web Apps**: Get accessToken from response, refreshToken in HTTP-only cookie automatically
✅ **Security**: Refresh tokens protected from XSS, access tokens short-lived
✅ **Flexibility**: Same API works for both platforms with minor client-side differences

This hybrid approach provides maximum security and flexibility for your cross-platform application!
