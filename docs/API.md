# 📊 API Documentation

## Overview

The TalkWithPdf Backend API provides endpoints for user authentication, file management, and space-based organization. All endpoints return JSON responses and follow RESTful conventions.

## Base URL
```
http://localhost:4000/api/v1
```

## Authentication

All protected endpoints require a valid JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## 🔐 Authentication Endpoints

### Register User
**POST** `/auth/signup`

Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Response (201):**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "64a123...",
    "name": "John Doe",
    "email": "john@example.com",
    "isEmailVerified": false
  }
}
```

### Login User
**POST** `/auth/login`

Authenticate user and receive JWT tokens.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  },
  "user": {
    "id": "64a123...",
    "name": "John Doe",
    "email": "john@example.com",
    "isEmailVerified": true
  }
}
```

### Logout User
**POST** `/auth/logout`

Invalidate refresh token and logout user.

**Headers:**
```
Authorization: Bearer <jwt_token>
Cookie: refreshToken=<refresh_token>
```

**Response (200):**
```json
{
  "message": "Logout successful"
}
```

### Refresh Token
**POST** `/auth/refresh`

Get new access token using refresh token.

**Request (Cookie):**
```
refreshToken=<refresh_token_value>
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

## 🏢 Space Management Endpoints

### List User Spaces
**GET** `/spaces`

Retrieve all spaces owned by the authenticated user.

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | 1 | Page number for pagination |
| `limit` | number | 10 | Number of spaces per page |
| `search` | string | - | Search in space names and descriptions |
| `sortBy` | string | `createdAt` | Sort field (`name`, `createdAt`, `updatedAt`) |
| `sortOrder` | string | `desc` | Sort order (`asc`, `desc`) |

**Example Request:**
```
GET /spaces?page=1&limit=5&search=project&sortBy=name&sortOrder=asc
```

**Response (200):**
```json
{
  "spaces": [
    {
      "id": "64a123...",
      "name": "Project Documents",
      "description": "All project-related files",
      "color": "#3B82F6",
      "icon": "folder",
      "fileCount": 15,
      "createdAt": "2025-09-27T10:00:00.000Z",
      "updatedAt": "2025-09-27T12:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalSpaces": 12,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Create Space
**POST** `/spaces`

Create a new space for organizing files.

**Request Body:**
```json
{
  "name": "Project Documents",
  "description": "All project-related files",
  "color": "#3B82F6",
  "icon": "folder"
}
```

**Response (201):**
```json
{
  "message": "Space created successfully",
  "space": {
    "id": "64a123...",
    "name": "Project Documents",
    "description": "All project-related files",
    "color": "#3B82F6",
    "icon": "folder",
    "fileCount": 0,
    "createdAt": "2025-09-27T10:00:00.000Z",
    "updatedAt": "2025-09-27T10:00:00.000Z"
  }
}
```

### Get Space Details
**GET** `/spaces/:spaceId`

Retrieve detailed information about a specific space.

**Response (200):**
```json
{
  "space": {
    "id": "64a123...",
    "name": "Project Documents",
    "description": "All project-related files",
    "color": "#3B82F6",
    "icon": "folder",
    "fileCount": 15,
    "createdAt": "2025-09-27T10:00:00.000Z",
    "updatedAt": "2025-09-27T12:30:00.000Z"
  }
}
```

**Error Responses:**
- `404` - Space not found
- `403` - Access denied (not your space)

### Update Space
**PUT** `/spaces/:spaceId`

Update space properties.

**Request Body:**
```json
{
  "name": "Updated Project Docs",
  "description": "Updated description",
  "color": "#10B981"
}
```

**Response (200):**
```json
{
  "message": "Space updated successfully",
  "space": {
    "id": "64a123...",
    "name": "Updated Project Docs",
    "description": "Updated description",
    "color": "#10B981",
    "icon": "folder",
    "fileCount": 15,
    "createdAt": "2025-09-27T10:00:00.000Z",
    "updatedAt": "2025-09-27T13:00:00.000Z"
  }
}
```

### Delete Space
**DELETE** `/spaces/:spaceId`

Delete a space and move all contained files to unorganized.

**Response (200):**
```json
{
  "message": "Space deleted successfully"
}
```

### Get Space Files
**GET** `/spaces/:spaceId/files`

Retrieve all files within a specific space.

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | 1 | Page number for pagination |
| `limit` | number | 10 | Number of files per page |
| `fileType` | string | - | Filter by file type (`pdf`, `doc`, `docx`) |

**Response (200):**
```json
{
  "files": [
    {
      "id": "64a456...",
      "originalName": "project-spec.pdf",
      "fileName": "unique-file-name.pdf",
      "fileSize": 2048576,
      "fileType": "pdf",
      "mimeType": "application/pdf",
      "uploadedAt": "2025-09-27T11:00:00.000Z",
      "space": {
        "id": "64a123...",
        "name": "Project Documents",
        "color": "#3B82F6",
        "icon": "folder"
      },
      "description": "Project specification document",
      "tags": ["spec", "project"]
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 2,
    "totalFiles": 15,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

## 📁 File Management Endpoints

### List Files
**GET** `/files`

Retrieve files with filtering and view options.

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | 1 | Page number for pagination |
| `limit` | number | 10 | Number of files per page |
| `fileType` | string | - | Filter by file type (`pdf`, `doc`, `docx`) |
| `view` | string | `all` | View mode (`all`, `space`, `unorganized`) |
| `spaceId` | string | - | Filter by specific space (when view=space) |
| `sortBy` | string | `uploadedAt` | Sort field (`uploadedAt`, `originalName`, `fileSize`) |
| `sortOrder` | string | `desc` | Sort order (`asc`, `desc`) |

**View Modes:**
- `all`: Show all user files
- `space`: Show files in a specific space (requires spaceId)
- `unorganized`: Show files not assigned to any space

**Example Requests:**
```
GET /files?view=all&fileType=pdf&page=1&limit=10
GET /files?view=space&spaceId=64a123...&sortBy=originalName
GET /files?view=unorganized&sortBy=uploadedAt&sortOrder=asc
```

**Response (200):**
```json
{
  "files": [
    {
      "id": "64a456...",
      "originalName": "document.pdf",
      "fileName": "unique-name.pdf",
      "fileSize": 1024768,
      "fileType": "pdf",
      "mimeType": "application/pdf",
      "uploadedAt": "2025-09-27T11:00:00.000Z",
      "space": {
        "id": "64a123...",
        "name": "Project Documents",
        "color": "#3B82F6",
        "icon": "folder"
      },
      "description": "Important document",
      "tags": ["important", "pdf"]
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalFiles": 47,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Upload Files
**POST** `/files/upload`

Upload one or multiple files with optional space assignment.

**Request (Multipart Form Data):**
```
Content-Type: multipart/form-data

files: [File objects]
description?: "File description"
tags?: ["tag1", "tag2"] or "single-tag"
spaceId?: "64a123..." (optional space assignment)
```

**Example cURL:**
```bash
curl -X POST http://localhost:4000/api/v1/files/upload \
  -H "Authorization: Bearer <token>" \
  -F "files=@document1.pdf" \
  -F "files=@document2.pdf" \
  -F "description=Project documents" \
  -F "tags=project,important" \
  -F "spaceId=64a123..."
```

**Response (201):**
```json
{
  "message": "Files uploaded successfully",
  "files": [
    {
      "id": "64a456...",
      "originalName": "document1.pdf",
      "fileName": "unique-name-1.pdf",
      "fileSize": 1024768,
      "fileType": "pdf",
      "mimeType": "application/pdf",
      "uploadedAt": "2025-09-27T11:00:00.000Z",
      "space": {
        "id": "64a123...",
        "name": "Project Documents",
        "color": "#3B82F6",
        "icon": "folder"
      },
      "description": "Project documents",
      "tags": ["project", "important"]
    }
  ]
}
```

### Get File Details
**GET** `/files/:fileId`

Retrieve detailed information about a specific file.

**Response (200):**
```json
{
  "file": {
    "id": "64a456...",
    "originalName": "document.pdf",
    "fileName": "unique-name.pdf",
    "fileSize": 1024768,
    "fileType": "pdf",
    "mimeType": "application/pdf",
    "uploadedAt": "2025-09-27T11:00:00.000Z",
    "space": {
      "id": "64a123...",
      "name": "Project Documents",
      "color": "#3B82F6",
      "icon": "folder"
    },
    "description": "Important document",
    "tags": ["important", "pdf"],
    "isActive": true
  }
}
```

### Update File Metadata
**PATCH** `/files/:fileId`

Update file description and tags.

**Request Body:**
```json
{
  "description": "Updated description",
  "tags": ["updated", "tag"]
}
```

**Response (200):**
```json
{
  "message": "File updated successfully",
  "file": {
    "id": "64a456...",
    "originalName": "document.pdf",
    "description": "Updated description",
    "tags": ["updated", "tag"],
    "updatedAt": "2025-09-27T13:00:00.000Z"
  }
}
```

### Delete File
**DELETE** `/files/:fileId`

Soft delete a file (mark as inactive).

**Response (200):**
```json
{
  "message": "File deleted successfully"
}
```

### File Statistics
**GET** `/files/stats`

Get file statistics for the authenticated user.

**Response (200):**
```json
{
  "stats": {
    "totalFiles": 47,
    "totalSize": 52428800,
    "fileTypes": {
      "pdf": 32,
      "doc": 10,
      "docx": 5
    },
    "spacesWithFiles": 8,
    "unorganizedFiles": 5,
    "recentUploads": {
      "today": 3,
      "thisWeek": 12,
      "thisMonth": 25
    }
  }
}
```

---

## 📧 Email Endpoints

### Send Verification Email
**POST** `/send-verification-email`

Send email verification to user.

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response (200):**
```json
{
  "message": "Verification email sent successfully"
}
```

### Verify Email
**GET** `/verify-email/:token`

Verify email using token from email link.

**Response (200):**
```json
{
  "message": "Email verified successfully"
}
```

---

## 🔒 Password Reset Endpoints

### Request Password Reset
**POST** `/forgot-password`

Request password reset email.

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response (200):**
```json
{
  "message": "Password reset email sent"
}
```

### Reset Password
**POST** `/reset-password`

Reset password using token.

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePassword123!"
}
```

**Response (200):**
```json
{
  "message": "Password reset successful"
}
```

---

## ❌ Error Responses

### Standard Error Format
```json
{
  "error": "Error description",
  "details": "Additional error details (optional)"
}
```

### HTTP Status Codes
| Code | Description |
|------|-------------|
| `200` | Success |
| `201` | Created |
| `400` | Bad Request - Invalid input |
| `401` | Unauthorized - Missing or invalid token |
| `403` | Forbidden - Access denied |
| `404` | Not Found - Resource doesn't exist |
| `409` | Conflict - Resource already exists |
| `422` | Unprocessable Entity - Validation error |
| `429` | Too Many Requests - Rate limit exceeded |
| `500` | Internal Server Error |

### Common Error Examples

**Validation Error (400):**
```json
{
  "error": "Validation failed",
  "details": {
    "name": "Name is required",
    "email": "Invalid email format"
  }
}
```

**Authentication Error (401):**
```json
{
  "error": "Authentication required"
}
```

**Authorization Error (403):**
```json
{
  "error": "Access denied - not your space"
}
```

**Not Found Error (404):**
```json
{
  "error": "Space not found"
}
```

**Rate Limit Error (429):**
```json
{
  "error": "Too many requests, please try again later"
}
```

---

## 📝 Request/Response Examples

### Complete File Upload Flow
```bash
# 1. Login to get token
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"SecurePass123!"}'

# 2. Create a space
curl -X POST http://localhost:4000/api/v1/spaces \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"My Documents","description":"Personal files"}'

# 3. Upload file to space
curl -X POST http://localhost:4000/api/v1/files/upload \
  -H "Authorization: Bearer <token>" \
  -F "files=@document.pdf" \
  -F "spaceId=<space-id>" \
  -F "description=Important document"

# 4. List files in space
curl -X GET http://localhost:4000/api/v1/files?view=space&spaceId=<space-id> \
  -H "Authorization: Bearer <token>"
```

---

## 🔧 Rate Limiting

Authentication endpoints have rate limiting:
- **Signup**: 5 requests per 15 minutes
- **Login**: 10 requests per 15 minutes
- **Password Reset**: 3 requests per 15 minutes

Other endpoints: 100 requests per 15 minutes per IP.

---

## 📊 Response Headers

All API responses include:
```
Content-Type: application/json
X-RateLimit-Limit: <limit>
X-RateLimit-Remaining: <remaining>
X-RateLimit-Reset: <reset-time>
```