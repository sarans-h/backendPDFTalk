# 🏗️ Architecture Guide

## System Overview

The TalkWithPdf Backend is built using Node.js and Express.js with MongoDB for data storage. The application provides user authentication, file management, and space-based organization.

## High-Level Architecture

```mermaid
graph TB
    A[Client Applications] --> C[Express.js Server]
    
    subgraph "Application Layer"
        C --> D[Middleware Stack]
        D --> E[Route Handlers]
        E --> F[Controllers]
        F --> G[Services]
    end
    
    subgraph "Data Layer"
        G --> H[MongoDB Database]
        G --> I[Local File System]
        G --> J[Email Service]
    end
    
    subgraph "Cross-Cutting Concerns"
        K[Authentication]
        L[Validation]
        N[Error Handling]
    end
    
    D --> K
    D --> L
    D --> N
```

## Core Components

### 1. **Application Server (Express.js)**
- **Responsibility**: HTTP request/response handling, middleware orchestration
- **Key Features**:
  - CORS configuration for cross-origin requests
  - Compression middleware for response optimization
  - Security headers with Helmet.js
  - JSON body parsing with size limits
  - Cookie parsing for refresh tokens

### 2. **Authentication System**
- **JWT Strategy**: Access tokens (20min) + Refresh tokens (1 day)
- **Security Features**:
  - Argon2 password hashing
  - Rate limiting on auth endpoints
  - HTTP-only cookies for refresh tokens
  - Input validation with Joi schemas

### 3. **Space-Based Organization**
- **Domain Model**: Users → Spaces → Files
- **Key Features**:
  - User-owned spaces for file organization
  - Access control based on ownership
  - File management within spaces

### 4. **File Management System**
- **Storage**: Local file system storage
- **Features**:
  - File type validation (PDF, DOC, DOCX)
  - File size limits (10MB maximum)
  - Unique filename generation

## Directory Structure

```
src/
├── app.ts              # Express app configuration
├── index.ts            # Application entry point
├── config/             # Configuration modules
│   ├── config.ts       # Environment configuration
│   ├── database.ts     # MongoDB connection
│   ├── cors.ts         # CORS configuration
│   ├── multer.ts       # File upload configuration
│   └── nodemailer.ts   # Email service configuration
├── controller/         # Request handlers
│   ├── auth.controller.ts
│   ├── space.controller.ts
│   ├── file.controller.ts
│   └── ...
├── middleware/         # Express middleware
│   ├── isAuth.ts       # Authentication middleware
│   ├── validate.ts     # Request validation
│   ├── errorHandler.ts # Global error handling
│   ├── logger.ts       # Request middleware
│   └── ...
├── models/             # Database models
│   ├── User.ts         # User model
│   ├── Space.ts        # Space model
│   ├── File.ts         # File model
│   └── ...
├── routes/             # Route definitions
│   └── v1/             # API version 1
│       ├── index.ts    # Route aggregation
│       ├── auth.route.ts
│       ├── space.route.ts
│       └── ...
├── utils/              # Utility functions
│   ├── generateTokens.util.ts
│   ├── sendEmail.util.ts
│   └── ...
├── validations/        # Joi validation schemas
│   ├── auth.validation.ts
│   ├── space.validation.ts
│   └── ...
└── types/              # TypeScript type definitions
    ├── express.d.ts    # Express extensions
    ├── jwt.d.ts        # JWT payload types
    └── ...
```

## Data Models

### User Model
```typescript
interface IUser {
  _id: ObjectId;
  name: string;
  email: string;           // Unique, validated
  password: string;        // Argon2 hashed
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Space Model
```typescript
interface ISpace {
  _id: ObjectId;
  name: string;            // Unique per user
  description?: string;
  color: string;           // Hex color code
  icon: string;           // Icon identifier
  ownerId: ObjectId;      // Reference to User
  isActive: boolean;      // Soft delete flag
  createdAt: Date;
  updatedAt: Date;
  fileCount: number;      // Virtual field
}
```

### File Model
```typescript
interface IFile {
  _id: ObjectId;
  originalName: string;
  fileName: string;        // Unique file name
  filePath: string;        // File system path
  fileSize: number;        // Bytes
  fileType: string;        // pdf, doc, docx
  mimeType: string;        // MIME type
  uploadedBy: ObjectId;    // Reference to User
  spaceId?: ObjectId;      // Optional reference to Space
  description?: string;
  tags: string[];
  isActive: boolean;       // Soft delete flag
  uploadedAt: Date;
  updatedAt: Date;
}
```

## Database Design

### Models
The application uses three main MongoDB collections:

1. **Users**: Store user account information
2. **Spaces**: Store user workspaces for file organization  
3. **Files**: Store file metadata and references

### Basic Indexes
- Users have unique email index
- Spaces are indexed by owner
- Files are indexed by uploader and space
    }
    
    Space {
        ObjectId _id PK
        string name
        string description
        string color
        string icon
        ObjectId ownerId FK
        boolean isActive
        Date createdAt
        Date updatedAt
    }
    
    File {
        ObjectId _id PK
        string originalName
        string fileName
## Security Features

### Authentication
- **JWT Tokens**: Access tokens with refresh token rotation
- **Password Security**: Argon2 hashing
- **Rate Limiting**: Applied to authentication endpoints

### Authorization  
- **Public Routes**: Registration, login
- **Protected Routes**: Require valid JWT token
- **Owner Verification**: Users can only access their own resources

### Input Validation
- **Joi Schemas**: Validate all incoming requests
- **File Validation**: Type and size restrictions for uploads
- **Sanitization**: Basic XSS protection

## Error Handling Strategy

### Error Types
## Error Handling

The application includes basic error handling:
- **Validation Errors**: 400 Bad Request for invalid input
- **Authentication Errors**: 401 Unauthorized for invalid tokens
- **Authorization Errors**: 403 Forbidden for access violations
- **Not Found Errors**: 404 for missing resources
- **Server Errors**: 500 for unexpected server issues

## Current Implementation

### Security Features
- ✅ JWT authentication with refresh tokens
- ✅ Argon2 password hashing  
- ✅ Rate limiting on auth endpoints
- ✅ CORS configuration
- ✅ Helmet.js security headers
- ✅ Input validation with Joi
- ✅ File type and size validation
- ✅ HTTP-only cookies for refresh tokens

## Testing

The application includes:
- **Unit Tests**: Test individual functions and utilities
- **Integration Tests**: Test API endpoints and database operations
- **Fast Test**: Quick MongoDB connectivity verification

## Summary

The TalkWithPdf Backend provides:
- **User Authentication**: Registration, login, and JWT-based auth
- **Space Management**: User workspaces for organizing files
- **File Management**: Upload, store, and manage PDF/DOC/DOCX files
- **Security**: Multiple layers of protection and validation
- **Testing**: Unit and integration test coverage

The system uses Express.js, MongoDB, and follows standard REST API patterns.