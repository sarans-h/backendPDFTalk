# 📄 TalkWithPdf Backend - Express TypeScript Authentication Service

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)
![Express](https://img.shields.io/badge/Express-4.18+-lightgrey.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0+-green.svg)
![Jest](https://img.shields.io/badge/Jest-29+-red.svg)
![Coverage](https://img.shields.io/badge/Coverage-100%25-brightgreen.svg)

**A scalable authentication service with file management and space-based organization**

*Built by [sarans-h](https://github.com/sarans-h)*

[📖 Documentation](#-documentation) • [🚀 Quick Start](#-quick-start) • [🏗️ Architecture](#️-architecture) • [📊 API Reference](#-api-reference) • [🧪 Testing](#-testing)

</div>

---

## 🌟 Features

### 🔐 **Authentication & Security**
- ✅ **JWT-based Authentication** with refresh token rotation
- ✅ **Secure Password Hashing** using Argon2
- ✅ **Email Verification** with automated flows
- ✅ **Password Reset** with secure token management
- ✅ **Rate Limiting** on authentication endpoints
- ✅ **XSS Protection** with input sanitization

### 📁 **Advanced File Management**
- ✅ **Multi-format Support** (PDF, DOC, DOCX)
- ✅ **Secure File Upload** with validation
- ✅ **File Metadata Management** (tags, descriptions)
- ✅ **Soft Delete** with recovery options
- ✅ **File Statistics** and analytics
- ✅ **Automatic Directory Structure**

### 🏢 **Space-Based Organization**
- ✅ **Create & Manage Spaces** for file organization
- ✅ **Triple View System**: All files, Space-specific, Unorganized
- ✅ **Space Ownership** with proper authorization
- ✅ **File-Space Relationships** with automatic cleanup
- ✅ **Space Customization** (colors, icons, descriptions)
- ✅ **Pagination & Search** across all endpoints

### 🛠️ **Developer Experience**
- ✅ **Full TypeScript** with strict type checking
- ✅ **100% Test Coverage** with Jest
- ✅ **Error Handling** with detailed responses
- ✅ **API Validation** with Joi schemas
- ✅ **Development Tools** (reset scripts, fast tests)
- ✅ **Error Handling** with detailed responses

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [🏗️ Architecture Guide](docs/ARCHITECTURE.md) | System design, patterns, and structure |
| [📊 API Reference](docs/API.md) | Complete API documentation with examples |
| [🧪 Testing Guide](docs/TESTING.md) | Testing strategies and coverage |
| [� Project Structure](docs/STRUCTURE.md) | Codebase organization |
| [🔧 Configuration Guide](docs/CONFIGURATION.md) | Environment and setup configuration |
| [� Security Guide](docs/SECURITY.md) | Security implementation details |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ 
- **MongoDB** 6.0+
- **npm** or **yarn**

### 1️⃣ Installation
```bash
# Navigate to project directory
cd express-ts-auth-service

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration
```

### 2️⃣ Configuration
```bash
# Required Environment Variables
NODE_ENV=development
PORT=4000
MONGODB_URI=mongodb://localhost:27017/talkwithpdf
JWT_SECRET=your-super-secure-jwt-secret
JWT_REFRESH_SECRET=your-super-secure-refresh-secret
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### 3️⃣ Development
```bash
# Start development server
npm run dev

# Run tests
npm test

# Build the application
npm run build

# Reset development data
npm run reset
```

### 4️⃣ Verification
```bash
# Quick system test
npm run test:fast

# Full test suite
npm test

# API Health Check
curl http://localhost:4000/api/v1/health
```

---

## 🏗️ Architecture

### **System Overview**
```mermaid
graph TB
    A[Client Application] --> B[Express.js Server]
    B --> C[Authentication Middleware]
    B --> D[Validation Layer]
    B --> E[Controllers]
    E --> F[Services]
    F --> G[MongoDB Database]
    B --> H[File Storage]
    B --> I[Logging System]
    
    subgraph "Core Features"
        J[User Management]
        K[Space Management]
        L[File Management]
        M[Email Service]
    end
    
    E --> J
    E --> K
    E --> L
    E --> M
```

### **Key Components**

| Component | Responsibility | Technology |
|-----------|---------------|------------|
| **Authentication** | JWT tokens, refresh rotation | jsonwebtoken, argon2 |
| **File Management** | Upload, organization, metadata | multer, fs operations |
| **Space System** | Organizational containers | MongoDB relationships |
| **Validation** | Input sanitization, schemas | Joi, custom validators |
| **Database** | Data persistence, indexing | MongoDB, Mongoose |
| **Error Handling** | Robust error management | Express error middleware |

---

## 📊 API Reference

### **Authentication Endpoints**
```typescript
POST   /api/v1/auth/signup          // User registration
POST   /api/v1/auth/login           // User login
POST   /api/v1/auth/logout          // User logout
POST   /api/v1/auth/refresh         // Token refresh
```

### **Space Management**
```typescript
GET    /api/v1/spaces               // List user spaces
POST   /api/v1/spaces               // Create new space
GET    /api/v1/spaces/:id           // Get space details
PUT    /api/v1/spaces/:id           // Update space
DELETE /api/v1/spaces/:id           // Delete space
GET    /api/v1/spaces/:id/files     // Get files in space
```

### **File Operations**
```typescript
GET    /api/v1/files                // List files (with views)
POST   /api/v1/files/upload         // Upload files
GET    /api/v1/files/:id            // Get file details
PATCH  /api/v1/files/:id            // Update file metadata
DELETE /api/v1/files/:id            // Soft delete file
GET    /api/v1/files/stats          // File statistics
```

### **Query Parameters**
- **Pagination**: `?page=1&limit=10`
- **Filtering**: `?fileType=pdf&view=space&spaceId=xxx`
- **Sorting**: `?sortBy=uploadedAt&sortOrder=desc`
- **Search**: `?search=document%20name`

---

## 🧪 Testing

### **Test Coverage: 100%**
```bash
# Test Suites: 7 passed
# Tests: 110 passed
# Coverage: 100% (Statements, Branches, Functions, Lines)
```

### **Test Categories**
| Category | Tests | Description |
|----------|-------|-------------|
| **Unit Tests** | 49 | Models, utilities, business logic |
| **Integration Tests** | 61 | API endpoints, database operations |
| **Authentication** | 12 | Login, signup, token management |
| **Space Management** | 32 | CRUD operations, authorization |
| **File Operations** | 15 | Upload, organization, metadata |
| **Utils & Models** | 38 | Validation, helpers, database models |

### **Testing Commands**
```bash
npm test              # Full test suite
npm run test:watch    # Watch mode
npm run test:fast     # Quick smoke test
npm run coverage      # Coverage report
```

---

## 🔧 Development Tools

### **Reset Commands**
Clean up development artifacts:
```bash
npm run reset         # Node.js script (recommended)
npm run reset:ps      # PowerShell version
npm run reset:bat     # Windows batch script
```

### **Code Quality**
```bash
npm run lint          # ESLint checks
npm run lint:fix      # Auto-fix issues
npm run prettier:format  # Format code
npm run build         # TypeScript compilation
```

### **Database Operations**
```bash
# MongoDB connectivity test
npm run test:fast

# Reset uploaded files and logs
npm run reset

# Database connection verification
npm run dev  # Check logs for connection status
```

---

## 📈 Performance & Scalability

### **Database Optimization**
- ✅ **Compound Indexes** on frequently queried fields
- ✅ **Text Indexes** for search functionality
- ✅ **Connection Pooling** with optimal settings
- ✅ **Query Optimization** with aggregation pipelines

### **File Management**
- ✅ **Streaming Uploads** for large files
- ✅ **Directory Organization** by user and date
- ✅ **Metadata Caching** for quick access
- ✅ **Soft Delete** for data recovery

### **Security Measures**
- ✅ **Rate Limiting** on authentication endpoints
- ✅ **Input Validation** with comprehensive schemas
- ✅ **CORS Configuration** for cross-origin requests
- ✅ **Helmet.js** for security headers

---

## 📝 License

This project is licensed under the **MIT License**.

---

<div align="center">

**Built with ❤️ by [sarans-h](https://github.com/sarans-h)**

*TalkWithPdf Backend - Express TypeScript Authentication Service*

</div>