# MongoDB Migration Guide

## Overview
This project has been migrated from Prisma + PostgreSQL/MySQL to native MongoDB with Mongoose ODM.

## Database Models

### User Model
- `_id`: ObjectId (MongoDB default)
- `name`: String (required)
- `email`: String (unique, optional)
- `password`: String (required)
- `emailVerified`: Date (optional)
- `createdAt`: Date (default: now)

### RefreshToken Model
- `_id`: ObjectId 
- `token`: String (required, unique)
- `userId`: ObjectId (reference to User)
- `createdAt`: Date (default: now)

### ResetToken Model
- `_id`: ObjectId
- `token`: String (required, unique)
- `expiresAt`: Date (required)
- `userId`: ObjectId (reference to User)
- `createdAt`: Date (default: now)

### EmailVerificationToken Model
- `_id`: ObjectId
- `token`: String (required, unique)
- `expiresAt`: Date (required)
- `userId`: ObjectId (reference to User)
- `createdAt`: Date (default: now)

### Account Model (for future social auth)
- `_id`: ObjectId
- `userId`: ObjectId (reference to User)
- `type`: String (required)
- `provider`: String (required)
- `providerAccountId`: String (required)
- `refresh_token`: String (optional)
- `access_token`: String (optional)
- `expiresAt`: Date (required)
- `token_type`: String (optional)
- `scope`: String (optional)
- `id_token`: String (optional)
- `session_state`: String (optional)

## Environment Variables
Update your .env file:

```env
# Replace these MySQL/PostgreSQL variables:
# MYSQL_DATABASE=
# MYSQL_ROOT_PASSWORD=
# DATABASE_URL=mysql://...

# With MongoDB URL:
MONGODB_URL=mongodb://localhost:27017/auth_service
# or for MongoDB Atlas:
# MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/database-name
```

## Setup Instructions

1. Install MongoDB locally or use MongoDB Atlas
2. Update your .env file with the correct MONGODB_URL
3. Install dependencies: `npm install`
4. Build the project: `npm run build`
5. Start the server: `npm start`

## Key Changes Made

1. Removed Prisma dependencies (`@prisma/client`, `prisma`)
2. Added Mongoose (`mongoose`, `@types/mongoose`)
3. Created MongoDB models using Mongoose schemas
4. Updated all database operations from Prisma syntax to Mongoose syntax
5. Changed database configuration from Prisma client to MongoDB connection
6. Updated environment variables and configuration files
7. Removed Prisma schema and migration files

## MongoDB vs Prisma Syntax Examples

### User Creation
```javascript
// Before (Prisma)
const user = await prismaClient.user.create({
  data: { name, email, password }
});

// After (Mongoose)
const user = await User.create({
  name, email, password
});
```

### Find User
```javascript
// Before (Prisma)
const user = await prismaClient.user.findUnique({
  where: { email }
});

// After (Mongoose)
const user = await User.findOne({ email });
```

### Update User
```javascript
// Before (Prisma)
await prismaClient.user.update({
  where: { id: userId },
  data: { emailVerified: new Date() }
});

// After (Mongoose)
await User.findByIdAndUpdate(userId, {
  emailVerified: new Date()
});
```

### Delete Records
```javascript
// Before (Prisma)
await prismaClient.refreshToken.deleteMany({
  where: { userId }
});

// After (Mongoose)
await RefreshToken.deleteMany({ userId });
```