# 🔐 Security Guide

## Overview

This security guide outlines the security measures and best practices implemented in the TalkWithPdf Backend. The application follows industry-standard security practices with JWT authentication, input validation, and secure file handling.

## 🛡️ Security Architecture

```mermaid
graph TB
    Client[Client Application] --> RateLimit[Rate Limiting]
    RateLimit --> CORS[CORS Policy]
    CORS --> Auth[JWT Authentication]
    Auth --> Authorization[User Authorization]
    Authorization --> Validation[Input Validation<br/>Sanitization]
    Validation --> App[Application Logic]
    App --> Database[(MongoDB Database)]
    App --> FileSystem[Local File Storage]
```

---

## 🔑 Authentication & Authorization

### JWT Implementation

#### Token Structure
```typescript
// JWT Payload Structure
interface JWTPayload {
  userId: string;           // User identifier
  email: string;           // User email
  iat: number;            // Issued at timestamp
  exp: number;            // Expiration timestamp
}

// Refresh Token Payload
interface RefreshTokenPayload {
  userId: string;
  iat: number;
  exp: number;
}
```

#### Token Security Configuration
```typescript
// JWT Configuration (from src/utils/generateTokens.util.ts)
const jwtConfig = {
  secret: process.env.JWT_SECRET,           // Strong secret key
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  algorithm: 'HS256',                       // HMAC SHA-256
  expiresIn: '15m',                        // Short expiry for access tokens
  refreshExpiresIn: '7d',                  // Longer expiry for refresh tokens
  
  // Cookie Security
  cookieOptions: {
    httpOnly: true,                        // Prevent XSS attacks
    secure: false,                         // Set to true when using HTTPS
    sameSite: 'lax',                       // CSRF protection
    maxAge: 7 * 24 * 60 * 60 * 1000,     // 7 days
  }
};
```

#### Token Generation & Validation
```typescript
// Token generation (implemented in src/utils/generateTokens.util.ts)
export const generateTokens = (user: IUser) => {
  const payload = {
    userId: user._id,
    email: user.email
  };
  
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRE });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRE });
  
  return { accessToken, refreshToken };
};

// Token validation (implemented in src/middleware/isAuth.ts)
export const isAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Access token is required' });
    }
    
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};
```

---

## 🛡️ Input Validation & Sanitization

### Joi Schema Validation

The application uses Joi for input validation across all endpoints:

#### Authentication Validation
```typescript
// User registration validation (src/validations/auth.validation.ts)
export const signupSchema = Joi.object({
  firstName: Joi.string()
    .trim()
    .min(2)
    .max(30)
    .required()
    .messages({
      'string.min': 'First name must be at least 2 characters',
      'string.max': 'First name cannot exceed 30 characters'
    }),
    
  lastName: Joi.string()
    .trim()
    .min(2)
    .max(30)
    .required(),
    
  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required(),
    
  password: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.min': 'Password must be at least 6 characters'
    })
});

// Login validation
export const signinSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required(),
    
  password: Joi.string()
    .required()
});
```

#### File Upload Validation
```typescript
// File validation (src/validations/file.validation.ts)
export const fileUploadSchema = Joi.object({
  spaceId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Invalid space ID format'
    }),
    
  tags: Joi.array()
    .items(Joi.string().trim().max(50))
    .max(10)
    .optional(),
    
  description: Joi.string()
    .trim()
    .max(500)
    .optional()
});
```

#### Space Management Validation
```typescript
// Space validation (src/validations/space.validation.ts)
export const createSpaceSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(1)
    .max(100)
    .required(),
    
  description: Joi.string()
    .trim()
    .max(500)
    .optional(),
    
  color: Joi.string()
    .pattern(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
    
  icon: Joi.string()
    .trim()
    .max(50)
    .optional()
});
```

### XSS Prevention
```typescript
// XSS sanitization (src/utils/sanitize.util.ts)
import DOMPurify from 'isomorphic-dompurify';

export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return input;
  
  // Remove HTML tags and dangerous content
  const sanitized = DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: []
  });
  
  // Remove potential script injections
  return sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
};

// Applied in validation middleware (src/middleware/validate.ts)
export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Sanitize input before validation
    req.body = sanitizeObject(req.body);
    
    const { error, value } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        message: 'Validation error',
        details: error.details.map(detail => detail.message)
      });
    }
    
    req.body = value;
    next();
  };
};
```

---

## 🚫 Rate Limiting

### Authentication Rate Limiting
```typescript
// Rate limiting implementation (src/middleware/authLimiter.ts)
import rateLimit from 'express-rate-limit';

// Strict rate limiting for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: {
    message: 'Too many authentication attempts, please try again later',
    retryAfter: 15 * 60 * 1000
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Reset counter on successful authentication
  skipSuccessfulRequests: true
});

// Applied to auth routes
app.use('/api/v1/auth', authLimiter);
```

---

## 🔒 Password Security

### Secure Password Hashing
```typescript
import bcrypt from 'bcrypt';

// Password hashing (implemented in User model)
const SALT_ROUNDS = 12;

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Password verification
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};
```

---

## 📁 File Security

### Secure File Upload
```typescript
// File upload security (src/config/multer.ts)
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // User-specific directory structure
    const uploadPath = path.join('uploads', req.user.id);
    cb(null, uploadPath);
  },
  
  filename: (req, file, cb) => {
    // Generate secure filename with timestamp
    const uniqueName = `${Date.now()}_${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1 // Single file upload
  },
  fileFilter: (req, file, cb) => {
    // MIME type validation
    const allowedMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, and DOCX files are allowed.'));
    }
  }
});
```

### File Path Security
```typescript
// Path traversal prevention (src/utils/compressFilter.util.ts)
import path from 'path';

export const sanitizeFilePath = (filePath: string): string => {
  // Remove path traversal attempts
  const normalized = path.normalize(filePath);
  
  // Ensure path doesn't go outside upload directory
  if (normalized.includes('..') || path.isAbsolute(normalized)) {
    throw new Error('Invalid file path');
  }
  
  return normalized;
};
```

---

## 🗄️ Database Security

### MongoDB Security Best Practices
```typescript
// Secure MongoDB connection (src/config/database.ts)
const mongooseOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

// NoSQL injection prevention
export const sanitizeQuery = (query: any): any => {
  if (query && typeof query === 'object') {
    for (const key in query) {
      // Remove MongoDB operators that could be used for injection
      if (key.startsWith('$') || key.includes('.')) {
        delete query[key];
      }
      
      if (typeof query[key] === 'object') {
        query[key] = sanitizeQuery(query[key]);
      }
    }
  }
  
  return query;
};
```

### Data Validation at Model Level
```typescript
// Model-level validation (example from src/models/User.ts)
const userSchema = new Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [30, 'First name cannot exceed 30 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(email: string) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      },
      message: 'Please provide a valid email address'
    }
  }
});
```

---



## 🌐 CORS & Headers Security

### CORS Configuration
```typescript
// CORS setup (src/config/cors.ts)
import cors from 'cors';

const corsOptions = {
  origin: function (origin: string | undefined, callback: Function) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      // Add your frontend domains here
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400 // 24 hours
};

export default cors(corsOptions);
```

### Security Headers
```typescript
// Security headers (implemented in src/app.ts with helmet)
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
```

---

## ✅ Security Implementation Summary

This TalkWithPdf Backend implements the following security measures:

### ✅ **Authentication & Authorization**
- JWT-based authentication with refresh token rotation
- Secure password hashing with bcrypt (12 rounds)
- HTTP-only cookies for refresh tokens
- User-based authorization for all protected endpoints

### ✅ **Input Validation & Sanitization**
- Joi validation schemas for all endpoints
- XSS prevention with DOMPurify sanitization
- NoSQL injection prevention in database queries
- File type and size validation for uploads

### ✅ **Rate Limiting & DDoS Protection**
- Authentication endpoint rate limiting (5 attempts per 15 minutes)
- Request-based rate limiting for API endpoints
- Automatic lockout after failed attempts

### ✅ **Data Protection**
- Secure password storage with salt and hash
- User-specific file organization
- Path traversal attack prevention
- Database connection security

### ✅ **File Security**
- MIME type validation for uploads
- File extension filtering
- Secure filename generation
- User-isolated storage directories

### ✅ **Network Security**
- CORS configuration for authorized origins
- Security headers with Helmet.js
- Configurable secure cookie settings
- Secure cookie configuration

### ✅ **Error Handling**
- Error handling middleware
- Failed authentication attempt tracking
- Request/response logging
- Security event handling

This security implementation provides robust protection for the application while maintaining usability and performance.