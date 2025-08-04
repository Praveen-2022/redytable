# Restaurant API Documentation

## Overview

This document describes the REST API endpoints for restaurant management in the RedyTable application.

## Base URL

```
https://your-domain.com/api/restaurant
```

## Authentication

All endpoints require authentication via the `x-user-id` header:

```
x-user-id: 507f1f77bcf86cd799439011
```

**Note**: In production, implement proper JWT token authentication instead of user ID headers.

## Endpoints

### 1. Restaurant Data Management

#### GET /api/restaurant/data

Fetch restaurant information by owner ID or restaurant ID.

**Query Parameters:**

- `ownerId` (string, optional): Restaurant owner's user ID
- `restaurantId` (string, optional): Restaurant's unique ID
- `includeBlacklisted` (boolean, optional): Include blacklisted restaurants (default: false)

**Example Request:**

```bash
GET /api/restaurant/data?ownerId=507f1f77bcf86cd799439011
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Pizza Palace",
    "owner": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "phoneNumber": "1234567890"
    },
    "restaurantAddress": "123 Main St, City, State 12345",
    "whatsappNumber": "1234567890",
    "phoneNumber": "1234567890",
    "ownerAddress": "456 Owner St, City, State 12345",
    "timing": "10:00 AM - 10:00 PM",
    "fssaiPhotoSrc": "https://example.com/fssai.jpg",
    "panCardPhotoSrc": "https://example.com/pan.jpg",
    "bankDetails": {
      "accountName": "Pizza Palace",
      "accountNumber": "1234567890",
      "ifscCode": "SBIN0001234"
    },
    "isBlacklisted": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Restaurant data retrieved successfully",
  "statusCode": 200
}
```

#### POST /api/restaurant/data

Create a new restaurant.

**Request Body:**

```json
{
  "name": "Pizza Palace",
  "owner": "507f1f77bcf86cd799439011",
  "restaurantAddress": "123 Main St, City, State 12345",
  "whatsappNumber": "1234567890",
  "phoneNumber": "1234567890",
  "ownerAddress": "456 Owner St, City, State 12345",
  "timing": "10:00 AM - 10:00 PM",
  "fssaiPhotoSrc": "https://example.com/fssai.jpg",
  "panCardPhotoSrc": "https://example.com/pan.jpg",
  "bankDetails": {
    "accountName": "Pizza Palace",
    "accountNumber": "1234567890",
    "ifscCode": "SBIN0001234"
  }
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Pizza Palace",
    "owner": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "phoneNumber": "1234567890"
    },
    "restaurantAddress": "123 Main St, City, State 12345",
    "whatsappNumber": "1234567890",
    "phoneNumber": "1234567890",
    "ownerAddress": "456 Owner St, City, State 12345",
    "timing": "10:00 AM - 10:00 PM",
    "fssaiPhotoSrc": "https://example.com/fssai.jpg",
    "panCardPhotoSrc": "https://example.com/pan.jpg",
    "bankDetails": {
      "accountName": "Pizza Palace",
      "accountNumber": "1234567890",
      "ifscCode": "SBIN0001234"
    },
    "isBlacklisted": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Restaurant created successfully",
  "statusCode": 201
}
```

#### PUT /api/restaurant/data

Update restaurant information or manage blacklist status.

**Query Parameters:**

- `restaurantId` (string, required): Restaurant's unique ID
- `action` (string, optional): Either "update" (default) or "blacklist"

**For Regular Updates (action=update or omitted):**

```json
{
  "name": "Updated Pizza Palace",
  "timing": "11:00 AM - 11:00 PM",
  "restaurantAddress": "456 Updated St, City, State 12345"
}
```

**For Blacklist Management (action=blacklist):**

```json
{
  "isBlacklisted": true
}
```

**Example Request:**

```bash
PUT /api/restaurant/data?restaurantId=507f1f77bcf86cd799439012&action=blacklist
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Pizza Palace",
    "isBlacklisted": true,
    "updatedAt": "2024-01-01T12:00:00.000Z"
  },
  "message": "Restaurant blacklisted successfully",
  "statusCode": 200
}
```

### 2. Restaurant Item Management

#### GET /api/restaurant/item

Fetch all items for a specific restaurant.

**Query Parameters:**

- `restaurantId` (string, required): Restaurant's unique ID
- `includeBlacklisted` (boolean, optional): Include blacklisted restaurants (default: false)

**Example Request:**

```bash
GET /api/restaurant/item?restaurantId=507f1f77bcf86cd799439012
```

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "foodItem": "Margherita Pizza",
      "time": "20-25 minutes",
      "price": 299,
      "vegNonVeg": "veg",
      "imageSrc": [
        "https://example.com/pizza1.jpg",
        "https://example.com/pizza2.jpg"
      ],
      "isAvailable": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "message": "Restaurant items retrieved successfully",
  "statusCode": 200
}
```

#### POST /api/restaurant/item

Create new items for a restaurant (bulk creation).

**Request Body:**

```json
{
  "restaurantId": "507f1f77bcf86cd799439012",
  "items": [
    {
      "foodItem": "Margherita Pizza",
      "time": "20-25 minutes",
      "price": 299,
      "vegNonVeg": "veg",
      "imageSrc": [
        "https://example.com/pizza1.jpg",
        "https://example.com/pizza2.jpg"
      ]
    },
    {
      "foodItem": "Chicken Pizza",
      "time": "25-30 minutes",
      "price": 399,
      "vegNonVeg": "non-veg",
      "imageSrc": ["https://example.com/chicken-pizza.jpg"]
    }
  ]
}
```

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "foodItem": "Margherita Pizza",
      "time": "20-25 minutes",
      "price": 299,
      "vegNonVeg": "veg",
      "imageSrc": [
        "https://example.com/pizza1.jpg",
        "https://example.com/pizza2.jpg"
      ],
      "isAvailable": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "message": "2 items created successfully",
  "statusCode": 201
}
```

#### PUT /api/restaurant/item

Update a specific item or toggle its availability.

**Query Parameters:**

- `itemId` (string, required): Item's unique ID
- `action` (string, required): Either "update" or "toggle-availability"

**For Full Update (action=update):**

```json
{
  "foodItem": "Updated Margherita Pizza",
  "price": 349,
  "time": "22-27 minutes"
}
```

**For Availability Toggle (action=toggle-availability):**

```json
{
  "isAvailable": false
}
```

**Example Request:**

```bash
PUT /api/restaurant/item?itemId=507f1f77bcf86cd799439013&action=update
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "foodItem": "Updated Margherita Pizza",
    "time": "22-27 minutes",
    "price": 349,
    "vegNonVeg": "veg",
    "imageSrc": [
      "https://example.com/pizza1.jpg",
      "https://example.com/pizza2.jpg"
    ],
    "isAvailable": true,
    "updatedAt": "2024-01-01T12:00:00.000Z"
  },
  "message": "Item updated successfully",
  "statusCode": 200
}
```

### 3. Admin Blacklist Management

#### GET /api/admin/blacklist

Get blacklisted users and restaurants (admin only).

**Query Parameters:**

- `type` (string, optional): 'users', 'restaurants', or 'all' (default: 'all')
- `limit` (number, optional): Number of records per page (default: 50)
- `page` (number, optional): Page number (default: 1)

**Example Request:**

```bash
GET /api/admin/blacklist?type=restaurants&limit=10&page=1
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "restaurants": {
      "data": [
        {
          "_id": "507f1f77bcf86cd799439012",
          "name": "Problematic Restaurant",
          "owner": {
            "_id": "507f1f77bcf86cd799439011",
            "name": "John Doe",
            "phoneNumber": "1234567890"
          },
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
POST /api/admin/blacklist?type=restaurant&id=507f1f77bcf86cd799439012
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Problematic Restaurant",
    "owner": "507f1f77bcf86cd799439011",
    "phoneNumber": "1234567890",
    "isBlacklisted": true,
    "updatedAt": "2024-01-01T12:00:00.000Z"
  },
  "message": "Restaurant blacklisted successfully",
  "statusCode": 200
}
```

## Error Responses

### Validation Error (400)

```json
{
  "success": false,
  "message": "Invalid restaurant data",
  "error": "Validation Error",
  "data": [
    {
      "code": "invalid_string",
      "minimum": 10,
      "type": "string",
      "inclusive": true,
      "exact": false,
      "message": "Restaurant address must be at least 10 characters",
      "path": ["restaurantAddress"]
    }
  ],
  "statusCode": 400
}
```

### Not Found (404)

```json
{
  "success": false,
  "message": "Restaurant not found or is blacklisted",
  "statusCode": 404
}
```

### Unauthorized (401)

```json
{
  "success": false,
  "message": "User ID required",
  "statusCode": 401
}
```

### Conflict (409)

```json
{
  "success": false,
  "message": "Restaurant already exists for this owner",
  "statusCode": 409
}
```

### Internal Server Error (500)

```json
{
  "success": false,
  "message": "Failed to create restaurant",
  "statusCode": 500
}
```

## Validation Rules

### Restaurant Data

- **name**: 1-200 characters
- **restaurantAddress**: 10-500 characters
- **whatsappNumber**: Exactly 10 digits
- **phoneNumber**: Exactly 10 digits
- **ownerAddress**: 10-500 characters
- **timing**: 1-100 characters
- **fssaiPhotoSrc**: Valid URL
- **panCardPhotoSrc**: Valid URL
- **bankDetails.accountName**: 1-100 characters
- **bankDetails.accountNumber**: 8-20 digits only
- **bankDetails.ifscCode**: Exactly 11 characters, format: AAAA0XXXXXX
- **isBlacklisted**: Boolean (default: false)

### Item Data

- **foodItem**: 1-200 characters
- **time**: 1-50 characters
- **price**: Positive number, max ₹10,000
- **vegNonVeg**: "veg" or "non-veg"
- **imageSrc**: Array of 1-10 valid URLs
- **isAvailable**: Boolean

### User Data

- **name**: 1-100 characters
- **phoneNumber**: Exactly 10 digits
- **cartCount**: Non-negative integer
- **isBlacklisted**: Boolean (default: false)

## Blacklist Functionality

### Features

1. **Automatic Exclusion**: Blacklisted restaurants and users are automatically excluded from normal operations
2. **Admin Management**: Dedicated admin endpoints for blacklist management
3. **Flexible Queries**: Option to include blacklisted entities when needed
4. **Audit Trail**: Blacklist status changes are tracked with timestamps

### Business Logic

- Blacklisted restaurants cannot create or manage items
- Blacklisted users cannot place orders
- Admin can view and manage blacklist status
- Blacklist status is preserved across all operations

## Best Practices

1. **Authentication**: Always include the `x-user-id` header
2. **Validation**: All input data is validated using Zod schemas
3. **Error Handling**: Comprehensive error responses with meaningful messages
4. **Performance**: Database queries are optimized with proper indexing
5. **Security**: Input sanitization and validation prevent injection attacks
6. **Rate Limiting**: Implement rate limiting in production
7. **Logging**: All operations are logged for debugging and monitoring
8. **Blacklist Management**: Use admin endpoints for blacklist operations

## Production Considerations

1. **JWT Authentication**: Replace header-based auth with JWT tokens
2. **Admin Authentication**: Implement proper admin role-based access control
3. **Rate Limiting**: Implement rate limiting using Redis or similar
4. **Caching**: Add Redis caching for frequently accessed data
5. **Monitoring**: Add application performance monitoring (APM)
6. **Logging**: Implement structured logging with correlation IDs
7. **Database**: Use connection pooling and read replicas for scalability
8. **Security**: Add CORS, helmet, and other security middleware
9. **Blacklist Monitoring**: Set up alerts for blacklist status changes
