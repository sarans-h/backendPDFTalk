# 🔧 Configuration Guide

## Overview

This guide covers the configuration of the TalkWithPdf Backend application. The application uses a single `.env` file for environment variable configuration management.

## 📋 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | ✅ | development | Application environment |
| `PORT` | ✅ | 4000 | Server port |
| `SERVER_URL` | ✅ | http://localhost:4000 | Server URL |
| `CORS_ORIGIN` | ✅ | http://localhost:3000 | Allowed CORS origins |
| `ACCESS_TOKEN_SECRET` | ✅ | - | JWT access token secret |
| `REFRESH_TOKEN_SECRET` | ✅ | - | JWT refresh token secret |
| `ACCESS_TOKEN_EXPIRE` | ✅ | 20m | Access token expiration |
| `REFRESH_TOKEN_EXPIRE` | ✅ | 1d | Refresh token expiration |
| `REFRESH_TOKEN_COOKIE_NAME` | ✅ | jid | Refresh token cookie name |
| `MONGODB_URL` | ✅ | - | MongoDB connection string |
| `SMTP_HOST` | ✅ | - | SMTP server host |
| `SMTP_PORT` | ❌ | 587 | SMTP server port |
| `SMTP_USERNAME` | ✅ | - | SMTP username |
| `SMTP_PASSWORD` | ✅ | - | SMTP password |
| `EMAIL_FROM` | ✅ | - | Email sender address |

## 🔧 Environment File Example

Create a `.env` file in the root directory:

```bash
# Server Configuration
NODE_ENV=development
PORT=4000
SERVER_URL=http://localhost:4000

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# JWT Configuration
ACCESS_TOKEN_SECRET=your_access_token_secret_here
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here
ACCESS_TOKEN_EXPIRE=20m
REFRESH_TOKEN_EXPIRE=1d
REFRESH_TOKEN_COOKIE_NAME=jid

# Database Configuration
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/database

# Email Configuration
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USERNAME=your-smtp-username
SMTP_PASSWORD=your-smtp-password
EMAIL_FROM=your-email@example.com
```

## 🔧 Configuration Files

The application configuration is managed through these files:

- **`src/config/config.ts`** - Main configuration with Joi validation
- **`src/config/cors.ts`** - CORS settings
- **`src/config/multer.ts`** - File upload configuration (10MB limit, PDF/DOC/DOCX only)
- **`src/config/cookieConfig.ts`** - JWT cookie settings
- **`src/config/database.ts`** - MongoDB connection setup
- **`src/config/nodemailer.ts`** - Email service configuration

## 📝 Configuration Validation

The application validates environment variables using Joi schema in `src/config/config.ts`:

```typescript
const envSchema = Joi.object().keys({
  NODE_ENV: Joi.string().valid('production', 'development', 'test').required(),
  PORT: Joi.string().required().default('4000'),
  SERVER_URL: Joi.string().required(),
  CORS_ORIGIN: Joi.string().required().default('*'),
  ACCESS_TOKEN_SECRET: Joi.string().min(8).required(),
  ACCESS_TOKEN_EXPIRE: Joi.string().required().default('20m'),
  REFRESH_TOKEN_SECRET: Joi.string().min(8).required(),
  REFRESH_TOKEN_EXPIRE: Joi.string().required().default('1d'),
  REFRESH_TOKEN_COOKIE_NAME: Joi.string().required().default('jid'),
  MONGODB_URL: Joi.string().required(),
  SMTP_HOST: Joi.string().required(),
  SMTP_PORT: Joi.string().default('587'),
  SMTP_USERNAME: Joi.string().required(),
  SMTP_PASSWORD: Joi.string().required(),
  EMAIL_FROM: Joi.string().email().required()
});
```

## 🔒 Implemented Security Features

### File Upload Security
- **File Size Limit**: 10MB maximum (configured in multer.ts)
- **Allowed Types**: PDF, DOC, DOCX only
- **Unique Filenames**: UUID-based naming
- **Temporary Storage**: Files stored in temp directory initially

### Authentication Security
- **Rate Limiting**: Applied to `/api/v1/auth` endpoints
- **JWT Tokens**: Access tokens (20m) and Refresh tokens (1d)
- **Cookie Security**: HTTP-only refresh token cookies
- **Input Validation**: Joi schemas for all endpoints

## 🛠️ Available Configuration Commands

The following npm scripts are available for the project:

```bash
# Development
npm run dev          # Start development server with watch mode
npm run build        # Build the project
npm run start        # Start the server

# Testing
npm test             # Run tests
npm run test:watch   # Run tests in watch mode
npm run coverage     # Run tests with coverage

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run prettier:format  # Format code with Prettier
```

This configuration setup provides:
- ✅ **Simplicity**: Single environment file for easy management
- ✅ **Security**: JWT tokens, CORS protection, and input validation
- ✅ **Validation**: Joi schema validation for all environment variables
- ✅ **File Handling**: Multer configuration with type and size restrictions
- ✅ **Rate Limiting**: Protection against brute force attacks on auth endpoints