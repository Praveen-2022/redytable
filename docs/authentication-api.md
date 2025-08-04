# Authentication API Documentation

## Overview

This document describes the complete authentication system for the RedyTable application, including JWT token management, admin authentication, and cookie-based sessions with enhanced security features.

## Complete Authentication Flow

### 1. Initial Site Access

- User opens the site
- System checks for valid authentication cookies/tokens
- If no valid auth found → redirect to login/signup

### 2. Login Flow

1. User enters phone number → `POST /api/auth/send-otp`
2. System checks if user exists → sends OTP via SMS (2-minute expiry)
3. User enters OTP → `POST /api/auth/login`
4. System verifies OTP → generates JWT token and sets cookies
5. User is authenticated and redirected to dashboard

### 3. Signup Flow

1. User enters phone number and name → `POST /api/auth/send-otp`
2. System creates temporary user → sends OTP via SMS (2-minute expiry)
3. User enters OTP → `POST /api/auth/signup`
4. System verifies OTP → updates user with name, generates JWT token and sets cookies
5. User is authenticated and redirected to dashboard

### 4. Admin Authentication

- Admins are regular users with `isAdmin: true`
- Admin routes require both valid JWT token and admin status
- Admin status is verified on every admin request

## Base URL

```
https://your-domain.com/api/auth
```

## Endpoints

### 1. OTP Management

#### POST /api/auth/send-otp

Send OTP to user's phone number for login/signup.

**Request Body:**

```json
{
  "phoneNumber": "1234567890"
}
```

**Example Response (Login - User exists):**

```json
{
  "success": true,
  "data": {
    "message": "OTP sent successfully"
  },
  "message": "OTP sent for login",
  "statusCode": 200
}
```

**Example Response (Signup - User doesn't exist):**

```json
{
  "success": true,
  "data": {
    "message": "OTP sent successfully"
  },
  "message": "OTP sent for signup",
  "statusCode": 201
}
```

**Security Features:**

- OTP is never returned in API responses
- OTP is sent via SMS only
- 2-minute expiration time
- OTP is cleared after successful verification
- Blacklist checking during OTP sending

### 2. Authentication Management

#### POST /api/auth/login

Login existing user with OTP verification and set authentication cookies.

**Request Body:**

```json
{
  "phoneNumber": "1234567890",
  "otp": "123456"
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "phoneNumber": "1234567890",
      "isAdmin": false
    },
    "message": "Login successful"
  },
  "statusCode": 200
}
```

**Cookies Set:**

- `auth-token`: JWT token (HTTP-only, secure)
- `user-id`: User ID (client accessible)
- `phone-number`: Phone number (client accessible)
- `is-admin`: Admin status (client accessible)

#### POST /api/auth/signup

Signup new user with name, phone number, and OTP verification.

**Request Body:**

```json
{
  "name": "John Doe",
  "phoneNumber": "1234567890",
  "otp": "123456"
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "phoneNumber": "1234567890",
      "isAdmin": false
    },
    "message": "Signup successful"
  },
  "statusCode": 201
}
```

**Cookies Set:**

- Same as login endpoint

#### POST /api/auth/logout

Logout user, blacklist the JWT token, and clear all authentication cookies.

**Example Response:**

```json
{
  "success": true,
  "data": {
    "message": "Logout successful"
  },
  "statusCode": 200
}
```

**Security Features:**

- JWT token is blacklisted in database
- All authentication cookies are cleared
- Token becomes invalid immediately
- Blacklisted tokens are automatically cleaned up after expiration

#### GET /api/auth/me

Get current user information and authentication status.

**Example Response (Authenticated):**

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "phoneNumber": "1234567890",
      "isAdmin": false,
      "isBlacklisted": false,
      "cartCount": 0,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "isAuthenticated": true
  },
  "message": "User information retrieved successfully",
  "statusCode": 200
}
```

**Example Response (Not Authenticated):**

```json
{
  "success": true,
  "data": {
    "user": null,
    "isAuthenticated": false
  },
  "message": "User not authenticated",
  "statusCode": 200
}
```

### 3. Admin Management

#### GET /api/admin/users

Get users with filtering and pagination (admin only).

**Query Parameters:**

- `limit` (number, optional): Records per page (default: 50)
- `page` (number, optional): Page number (default: 1)
- `name` (string, optional): Filter by name (case-insensitive)
- `phoneNumber` (string, optional): Filter by phone number
- `isBlacklisted` (boolean, optional): Filter by blacklist status
- `isAdmin` (boolean, optional): Filter by admin status
- `hasOrders` (boolean, optional): Filter by order history

**Example Request:**

```bash
GET /api/admin/users?limit=10&page=1&isAdmin=true
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Admin User",
        "phoneNumber": "1234567890",
        "isAdmin": true,
        "isBlacklisted": false,
        "cartCount": 0,
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "pages": 1
    }
  },
  "message": "Users retrieved successfully",
  "statusCode": 200
}
```

#### POST /api/admin/users

Promote or demote user admin status (admin only).

**Query Parameters:**

- `userId` (string, required): User ID to modify

**Request Body:**

```json
{
  "isAdmin": true
}
```

**Example Request:**

```bash
POST /api/admin/users?userId=507f1f77bcf86cd799439011
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "phoneNumber": "1234567890",
    "isAdmin": true,
    "isBlacklisted": false,
    "updatedAt": "2024-01-01T12:00:00.000Z"
  },
  "message": "User promoted to admin successfully",
  "statusCode": 200
}
```

### 4. Blacklist Management

#### GET /api/admin/blacklist

Get blacklisted users and restaurants (admin only).

**Query Parameters:**

- `type` (string, optional): 'users', 'restaurants', or 'all' (default: 'all')
- `limit` (number, optional): Records per page (default: 50)
- `page` (number, optional): Page number (default: 1)

**Example Request:**

```bash
GET /api/admin/blacklist?type=users&limit=10&page=1
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "users": {
      "data": [
        {
          "_id": "507f1f77bcf86cd799439011",
          "name": "Problematic User",
          "phoneNumber": "1234567890",
          "isBlacklisted": true,
          "createdAt": "2024-01-01T00:00:00.000Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "total": 1,
        "pages": 1
      }
    }
  },
  "message": "Blacklist data retrieved successfully",
  "statusCode": 200
}
```

#### POST /api/admin/blacklist

Blacklist or unblacklist a user or restaurant (admin only).

**Query Parameters:**

- `type` (string, required): 'user' or 'restaurant'
- `id` (string, required): User ID or Restaurant ID

**Request Body:**

```json
{
  "isBlacklisted": true
}
```

**Example Request:**

```bash
POST /api/admin/blacklist?type=user&id=507f1f77bcf86cd799439011
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Problematic User",
    "phoneNumber": "1234567890",
    "isBlacklisted": true,
    "updatedAt": "2024-01-01T12:00:00.000Z"
  },
  "message": "User blacklisted successfully",
  "statusCode": 200
}
```

### 5. Token Security Management

#### GET /api/admin/blacklisted-tokens

Get blacklisted JWT tokens for security monitoring (admin only).

**Query Parameters:**

- `limit` (number, optional): Records per page (default: 50)
- `page` (number, optional): Page number (default: 1)
- `userId` (string, optional): Filter by user ID
- `phoneNumber` (string, optional): Filter by phone number

**Example Request:**

```bash
GET /api/admin/blacklisted-tokens?limit=10&page=1
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "_id": "507f1f77bcf86cd799439016",
        "userId": "507f1f77bcf86cd799439011",
        "phoneNumber": "1234567890",
        "blacklistedAt": "2024-01-01T12:00:00.000Z",
        "expiresAt": "2024-01-08T12:00:00.000Z",
        "createdAt": "2024-01-01T12:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "pages": 1
    }
  },
  "message": "Blacklisted tokens retrieved successfully",
  "statusCode": 200
}
```

## Authentication Headers

### JWT Token Authentication

The application supports JWT token authentication through:

1. **Cookies (Primary)**: JWT token is stored in HTTP-only cookie `auth-token`
2. **Authorization Header (Fallback)**: Bearer token in Authorization header

**Authorization Header Format:**

```
Authorization: Bearer <jwt-token>
```

### Cookie Structure

- `auth-token`: JWT token (HTTP-only, secure, 7 days expiry)
- `user-id`: User ID (client accessible)
- `phone-number`: Phone number (client accessible)
- `is-admin`: Admin status (client accessible)

## JWT Token Structure

### Token Payload

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "phoneNumber": "1234567890",
  "isAdmin": false,
  "iat": 1704067200,
  "exp": 1704672000
}
```

### Token Configuration

- **Secret**: `JWT_SECRET` environment variable
- **Expiry**: `JWT_EXPIRES_IN` environment variable (default: 7 days)
- **Algorithm**: HS256

## Security Features

### 1. Token Security

- JWT tokens are stored in HTTP-only cookies
- Tokens include user ID, phone number, and admin status
- Automatic token verification on protected routes
- Token expiration handling
- **Token blacklisting on logout**
- **Blacklist checking on every authenticated request**

### 2. OTP Security

- **OTP is never returned in API responses**
- 6-digit OTP with 2-minute expiration
- OTP is cleared after successful verification
- Temporary users created during signup process
- Blacklist checking during OTP sending
- **SMS-only delivery (no frontend exposure)**

### 3. Admin Protection

- Admin routes require both valid JWT and admin status
- Admin status is verified on every admin request
- Prevention of self-demotion from admin
- Comprehensive admin audit trail

### 4. Blacklist Protection

- Blacklisted users cannot access any protected routes
- Blacklisted restaurants are excluded from operations
- Admin-only blacklist management
- **Blacklisted tokens are invalidated immediately**

### 5. Restaurant Ownership

- Restaurant operations require ownership verification
- Automatic restaurant ownership validation
- Protection against unauthorized access

### 6. Token Blacklisting

- **JWT tokens are blacklisted on logout**
- **Blacklisted tokens are checked on every request**
- **Automatic cleanup of expired blacklisted tokens**
- **Admin monitoring of blacklisted tokens**

## Error Responses

### Authentication Errors

#### Unauthorized (401)

```json
{
  "success": false,
  "message": "Authentication token required",
  "statusCode": 401
}
```

#### Invalid Token (401)

```json
{
  "success": false,
  "message": "Invalid or expired token",
  "statusCode": 401
}
```

#### Token Invalidated (401)

```json
{
  "success": false,
  "message": "Token has been invalidated",
  "statusCode": 401
}
```

#### Invalid OTP (401)

```json
{
  "success": false,
  "message": "Invalid or expired OTP",
  "statusCode": 401
}
```

#### Forbidden (403)

```json
{
  "success": false,
  "message": "Admin access required",
  "statusCode": 403
}
```

#### Blacklisted User (403)

```json
{
  "success": false,
  "message": "User is blacklisted",
  "statusCode": 403
}
```

### Validation Errors

#### Invalid Phone Number (400)

```json
{
  "success": false,
  "message": "Invalid phone number",
  "error": "Validation Error",
  "data": [
    {
      "code": "invalid_string",
      "message": "Phone number must be exactly 10 digits",
      "path": ["phoneNumber"]
    }
  ],
  "statusCode": 400
}
```

#### User Already Exists (409)

```json
{
  "success": false,
  "message": "User already exists. Please login instead.",
  "statusCode": 409
}
```

## Environment Variables

### Required Environment Variables

```bash
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Database
MONGODB_URI=mongodb://localhost:27017/redytable
```

### Optional Environment Variables

```bash
# Node Environment
NODE_ENV=production

# Cookie Security (auto-configured based on NODE_ENV)
# In production: secure=true, httpOnly=true
# In development: secure=false, httpOnly=true
```

## Best Practices

### 1. Token Management

- Always use HTTP-only cookies for JWT storage
- Implement proper token expiration
- **Blacklist tokens on logout**
- **Check token blacklist on every request**
- Verify token validity on every request

### 2. OTP Management

- **Never expose OTP in API responses**
- Use short expiration times (2 minutes)
- Clear OTP after successful verification
- Implement rate limiting for OTP requests
- **Use secure SMS delivery only**

### 3. Admin Security

- Verify admin status on every admin route
- Implement role-based access control
- Log all admin actions
- Prevent privilege escalation

### 4. User Protection

- Validate user status before operations
- Implement blacklist checks
- Protect sensitive user data
- Use secure session management

### 5. Production Security

- Use strong JWT secrets
- Enable HTTPS in production
- Implement rate limiting
- Add security headers
- **Monitor blacklisted tokens**

## Client-Side Integration

### Complete Authentication Flow

```javascript
// 1. Check authentication status on app load
const checkAuth = async () => {
  const response = await fetch("/api/auth/me", {
    credentials: "include",
  });
  const data = await response.json();

  if (data.success && data.data.isAuthenticated) {
    // User is authenticated, redirect to dashboard
    return data.data.user;
  } else {
    // User not authenticated, show login/signup
    return null;
  }
};

// 2. Send OTP for login/signup
const sendOTP = async (phoneNumber) => {
  const response = await fetch("/api/auth/send-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ phoneNumber }),
  });

  const data = await response.json();

  if (data.success) {
    // OTP sent successfully via SMS
    // No OTP returned in response for security
    return data;
  }

  throw new Error(data.message);
};

// 3. Login with OTP
const login = async (phoneNumber, otp) => {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ phoneNumber, otp }),
  });

  const data = await response.json();

  if (data.success) {
    // Cookies are automatically set
    // User is now authenticated
    return data.data.user;
  }

  throw new Error(data.message);
};

// 4. Signup with OTP
const signup = async (name, phoneNumber, otp) => {
  const response = await fetch("/api/auth/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, phoneNumber, otp }),
  });

  const data = await response.json();

  if (data.success) {
    // Cookies are automatically set
    // User is now authenticated
    return data.data.user;
  }

  throw new Error(data.message);
};

// 5. Logout (blacklists token)
const logout = async () => {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
  });

  const data = await response.json();

  if (data.success) {
    // Cookies are automatically cleared
    // Token is blacklisted in database
    // Redirect to login page
    return true;
  }

  throw new Error(data.message);
};
```

### Checking Authentication Status

```javascript
// Check if user is authenticated
const isAuthenticated = () => {
  const userId = getCookie("user-id");
  const isAdmin = getCookie("is-admin") === "true";

  return {
    isAuthenticated: !!userId,
    userId,
    isAdmin,
  };
};
```

### Making Authenticated Requests

```javascript
// Example: Get user's restaurants
const getMyRestaurants = async () => {
  const response = await fetch(
    "/api/restaurant/data?ownerId=" + getCookie("user-id"),
    {
      credentials: "include", // Include cookies
    }
  );

  return response.json();
};
```

## Production Considerations

1. **JWT Security**: Use strong, unique JWT secrets
2. **Cookie Security**: Enable secure cookies in production
3. **OTP Delivery**: Integrate with reliable SMS service (Twilio, AWS SNS, etc.)
4. **Rate Limiting**: Implement rate limiting for auth endpoints
5. **Monitoring**: Monitor authentication failures and admin actions
6. **Backup**: Implement backup authentication methods
7. **Audit**: Log all authentication and admin actions
8. **HTTPS**: Always use HTTPS in production
9. **Session Management**: Implement proper session cleanup
10. **Token Blacklisting**: Monitor and manage blacklisted tokens
11. **OTP Security**: Never expose OTP in any API responses
12. **SMS Integration**: Ensure reliable SMS delivery for OTP
