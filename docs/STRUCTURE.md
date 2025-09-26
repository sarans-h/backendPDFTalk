# 📋 Project Structure

## Overview

This document describes the organization of the TalkWithPdf Backend codebase files and directories.

## Root Directory Structure

```
express-ts-auth-service/
├── 📁 __test__/                 # Test files
├── 📁 coverage/                 # Test coverage reports
├── 📁 docs/                     # Documentation
├── 📁 logs/                     # Log files directory
├── 📁 scripts/                  # Utility scripts
├── 📁 src/                      # Source code
├── 📁 uploads/                  # File uploads
├── 📄 .env.example              # Environment variables template
├── 📄 .gitignore               # Git ignore rules
├── 📄 jest.config.js           # Jest test configuration
├── 📄 package.json             # Node.js dependencies and scripts
├── 📄 README.md                # Main project documentation
├── 📄 tsconfig.json            # TypeScript configuration
├── 📄 tsconfig.build.json      # Build-specific TypeScript config
└── 📄 tsconfig.test.json       # Test-specific TypeScript config
```

## Source Code Structure (`src/`)

```
src/
├── 📄 app.ts                    # Express application setup
├── 📄 index.ts                  # Application entry point
├── 📁 config/                   # Configuration modules
│   ├── 📄 config.ts             # Environment configuration
│   ├── 📄 cookieConfig.ts       # Cookie settings
│   ├── 📄 cors.ts               # CORS configuration
│   ├── 📄 database.ts           # MongoDB connection
│   ├── 📄 multer.ts             # File upload configuration
│   └── 📄 nodemailer.ts         # Email service setup
├── 📁 controller/               # Request handlers
│   ├── 📄 auth.controller.ts    # Authentication operations
│   ├── 📄 file.controller.ts    # File management operations
│   ├── 📄 forgotPassword.controller.ts  # Password reset
│   ├── 📄 space.controller.ts   # Space management operations
│   └── 📄 verifyEmail.controller.ts     # Email verification
├── 📁 middleware/               # Express middleware
│   ├── 📄 authLimiter.ts        # Rate limiting for auth endpoints
│   ├── 📄 errorHandler.ts       # Global error handling
│   ├── 📄 isAuth.ts             # Authentication middleware
│   ├── 📄 logger.ts             # Logging middleware
│   ├── 📄 validate.ts           # Request validation middleware
│   └── 📄 xssMiddleware.ts      # XSS protection
├── 📁 models/                   # Database models
│   ├── 📄 Account.ts            # User account model
│   ├── 📄 EmailVerificationToken.ts  # Email verification tokens
│   ├── 📄 File.ts               # File model
│   ├── 📄 index.ts              # Model exports
│   ├── 📄 RefreshToken.ts       # JWT refresh tokens
│   ├── 📄 ResetToken.ts         # Password reset tokens
│   ├── 📄 Space.ts              # Space model
│   └── 📄 User.ts               # User model
├── 📁 routes/                   # Route definitions
│   └── 📁 v1/                   # API version 1
│       ├── 📄 auth.route.ts     # Authentication routes
│       ├── 📄 file.route.ts     # File management routes
│       ├── 📄 index.ts          # Route aggregation
│       ├── 📄 password.route.ts # Password operations routes
│       ├── 📄 space.route.ts    # Space management routes
│       └── 📄 verifyEmail.route.ts  # Email verification routes
├── 📁 types/                    # TypeScript type definitions
│   ├── 📄 env.d.ts              # Environment variables types
│   ├── 📄 express.d.ts          # Express extensions
│   ├── 📄 jwt.d.ts              # JWT payload types
│   └── 📄 types.ts              # Common type definitions
├── 📁 utils/                    # Utility functions
│   ├── 📄 compressFilter.util.ts    # Compression utility
│   ├── 📄 generateTokens.util.ts    # JWT token generation
│   ├── 📄 sanitize.util.ts          # XSS sanitization
│   └── 📄 sendEmail.util.ts         # Email sending utility
└── 📁 validations/              # Input validation schemas
    ├── 📄 auth.validation.ts    # Authentication validation
    ├── 📄 file.validation.ts    # File operation validation
    ├── 📄 password.validation.ts    # Password validation
    ├── 📄 space.validation.ts   # Space validation
    └── 📄 verifyEmail.validation.ts # Email verification validation
```

## Test Structure (`__test__/`)

```
__test__/
├── 📄 fastTest.ts               # Quick smoke test
├── 📄 README.md                # Testing documentation
├── 📁 integration/             # Integration tests
│   ├── 📄 auth.test.ts         # Authentication API tests
│   ├── 📄 file.test.ts         # File management API tests
│   └── 📄 space.test.ts        # Space management API tests
├── 📁 setup/                   # Test configuration
│   └── 📄 testSetup.ts         # Jest setup file
└── 📁 unit/                    # Unit tests
    ├── 📄 file.test.ts         # File utility tests
    ├── 📄 models.test.ts       # Database model tests
    ├── 📄 space.test.ts        # Space model tests
    └── 📄 utils.test.ts        # Utility function tests
```

## Documentation Structure (`docs/`)

```
docs/
├── 📄 API.md                   # Complete API documentation
├── 📄 ARCHITECTURE.md          # System architecture guide
├── 📄 CONFIGURATION.md         # Configuration guide
├── 📄 SECURITY.md              # Security implementation
├── 📄 STRUCTURE.md             # This file
└── 📄 TESTING.md               # Testing guide
```

## Scripts Directory (`scripts/`)

```
scripts/
├── 📄 README.md                # Scripts documentation
├── 📄 reset.bat                # Windows batch reset script
├── 📄 reset.js                 # Node.js reset script
└── 📄 reset.ps1                # PowerShell reset script
```

## Configuration Files

### TypeScript Configuration

| File | Purpose |
|------|---------|
| `tsconfig.json` | Main TypeScript configuration |
| `tsconfig.build.json` | Build configuration |
| `tsconfig.test.json` | Test-specific configuration |

### Jest Configuration (`jest.config.js`)
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/__test__/setup/testSetup.ts'],
  collectCoverageFrom: [
    'src/**/*.{ts,js}',
    '!src/**/*.d.ts',
  ],
  testMatch: [
    '**/__test__/**/*.test.{ts,js}',
  ],
};
```

## File Naming Conventions

### Source Files
- **Controllers**: `*.controller.ts` - Handle HTTP requests
- **Models**: `*.ts` - Database models (capitalized)
- **Routes**: `*.route.ts` - Route definitions
- **Middleware**: `*.ts` - Express middleware functions
- **Utils**: `*.util.ts` - Utility functions
- **Validations**: `*.validation.ts` - Joi validation schemas
- **Types**: `*.d.ts` - TypeScript type definitions

### Test Files
- **Unit Tests**: `*.test.ts` in `__test__/unit/`
- **Integration Tests**: `*.test.ts` in `__test__/integration/`
- **Test Utilities**: `*Setup.ts` in `__test__/setup/`

## Key Files

### Controllers
- `auth.controller.ts` - User registration, login, logout
- `space.controller.ts` - Create and manage user spaces  
- `file.controller.ts` - File upload and management
- `forgotPassword.controller.ts` - Password reset functionality
- `verifyEmail.controller.ts` - Email verification

### Models  
- `User.ts` - User account data and authentication
- `Space.ts` - User workspaces for file organization
- `File.ts` - File metadata and storage information

### Routes
API routes are organized by version in `routes/v1/`:
- `auth.route.ts` - Authentication endpoints
- `space.route.ts` - Space management endpoints  
- `file.route.ts` - File management endpoints

## Current Project Files

### Environment Configuration
- `.env` - Environment variables for all settings
- `logs/` - Application logs
- `uploads/` - File upload storage

### Build Output Structure

The TypeScript code is compiled to JavaScript in the `dist/` directory:

```
dist/                           # Compiled JavaScript output
├── 📄 index.js                 # Main application entry
├── 📁 config/                  # Configuration files
├── 📁 controller/              # Request handlers
├── 📁 middleware/              # Express middleware
├── 📁 models/                  # Database models
├── 📁 routes/                  # API routes
├── 📁 utils/                   # Utility functions
└── 📁 validations/             # Input validation
```

## Dependencies Organization

### Key Dependencies
- **Core Framework**: express, mongoose
- **Authentication**: jsonwebtoken, argon2  
- **Validation**: joi
- **File Handling**: multer
- **Email**: nodemailer
- **Security**: helmet, cors, express-rate-limit
- **TypeScript**: typescript, @types/*
- **Testing**: jest, ts-jest, supertest
- **Code Quality**: eslint, prettier
- **Development Tools**: nodemon, cross-env

## Code Organization Principles

### 1. **Single Responsibility**
Each module has one clear responsibility:
- Controllers handle HTTP requests/responses
- Models define data structure and validation
- Services contain business logic
- Utils provide helper functions

### 2. **Dependency Injection**
Dependencies are injected rather than imported directly:
```typescript
// Good: Dependency injection
export const createUser = async (userRepository: IUserRepository) => {
  // ...
}

// Avoid: Direct dependency
import { User } from '../models/User'
```

## Organization Principles

### File Organization
- **Controllers**: Handle HTTP requests and responses
- **Models**: Define database schemas and data validation  
- **Routes**: Define API endpoints and middleware
- **Middleware**: Authentication, validation, error handling
- **Utils**: Helper functions and utilities
- **Config**: Environment and service configuration

### Code Structure
- Clear separation between routes, controllers, and models
- Centralized configuration management
- Consistent file naming conventions
- Modular design for maintainability
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
