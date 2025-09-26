# Test Suite Documentation

This directory contains comprehensive tests for the MongoDB-migrated authentication service.

## Test Structure

```
__test__/
├── setup/
│   └── testSetup.ts          # MongoDB Memory Server setup for tests
├── unit/
│   ├── models.test.ts        # MongoDB model tests
│   └── utils.test.ts         # Utility function tests
├── integration/
│   └── auth.test.ts          # API endpoint integration tests
├── fastTest.ts               # Quick database connectivity test
└── README.md                 # This file
```

## Available Test Commands

### 1. Fast Test (Quick MongoDB Verification)
```bash
npm run test:fast
```
- **Purpose**: Quickly verify MongoDB connectivity is working
- **Duration**: ~5 seconds
- **Tests**: Basic CRUD operations, password hashing, relationships
- **Use Case**: Quick verification after setup

### 2. Full Test Suite
```bash
npm test
```
- **Purpose**: Run all unit and integration tests
- **Duration**: ~30-60 seconds
- **Tests**: Complete test coverage with MongoDB Memory Server
- **Use Case**: Automated testing

### 3. Watch Mode
```bash
npm run test:watch
```
- **Purpose**: Run tests in watch mode during development
- **Duration**: Continuous
- **Tests**: Re-runs tests when files change

### 4. Coverage Report
```bash
npm run coverage
```
- **Purpose**: Generate test coverage report
- **Output**: HTML coverage report in `coverage/` directory

## Test Features

### MongoDB Memory Server
- Uses in-memory MongoDB for isolated testing
- No need for external MongoDB instance
- Automatic cleanup between tests
- Fast and reliable test execution

### Comprehensive Coverage
- **Models**: All MongoDB models (User, RefreshToken, ResetToken, etc.)
- **Authentication**: Signup, login, logout, token refresh
- **Email Verification**: Token generation and validation
- **Password Reset**: Token-based password reset flow
- **Security**: XSS sanitization, password hashing
- **Utilities**: Token generation, sanitization functions

### Integration Testing
- Real HTTP requests using supertest
- Cookie handling and JWT tokens
- Database state verification
- Error handling and validation

## Environment Variables for Testing

Create `.env.test` file with:
```env
NODE_ENV=test
MONGODB_URL=mongodb://localhost:27017/auth_service_test
ACCESS_TOKEN_SECRET=test_secret_access
REFRESH_TOKEN_SECRET=test_secret_refresh
# ... other required variables
```

## Test Database

### For Fast Test
- Uses real MongoDB connection
- Requires MongoDB running locally or connection to MongoDB Atlas
- Creates and cleans up test data
- Uses separate test database

### For Full Test Suite
- Uses MongoDB Memory Server (in-memory)
- No external dependencies
- Automatic setup and teardown
- Isolated test environment

## Running Tests

1. **Prerequisites**:
   ```bash
   npm install
   ```

2. **Quick Verification**:
   ```bash
   npm run test:fast
   ```

3. **Full Test Suite**:
   ```bash
   npm test
   ```

## Test Output Examples

### Successful Fast Test
```
🚀 Starting MongoDB Fast Test...

✅ MongoDB connected successfully

📝 Test 1: Creating user...
✅ User created with ID: 507f1f77bcf86cd799439011

🔍 Test 2: Finding user...
✅ User found: Fast Test User (fasttest@example.com)

🔐 Test 3: Password verification...
✅ Password verification successful

🎫 Test 4: Creating refresh token...
✅ Refresh token created: fast_test_refresh_token_123

📝 Test 5: Updating user...
✅ User email verification updated

🗑️ Test 6: Cleanup operations...
✅ Cleanup completed

🎉 All tests passed! MongoDB is working correctly.
```

### Full Test Suite Output
```
 PASS  __test__/unit/models.test.ts
 PASS  __test__/unit/utils.test.ts
 PASS  __test__/integration/auth.test.ts

Test Suites: 3 passed, 3 total
Tests:       25 passed, 25 total
Snapshots:   0 total
Time:        15.23 s
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running for fast tests
- Check MONGODB_URL in environment variables
- Verify network connectivity for Atlas connections

### Memory Server Issues
- Increase Jest timeout if needed
- Ensure sufficient system memory
- Check Node.js version compatibility

### Test Failures
- Check environment variables are set correctly
- Ensure all dependencies are installed
- Verify MongoDB version compatibility

## Contributing

When adding new tests:
1. Follow the existing naming convention
2. Use descriptive test names
3. Clean up test data in afterEach hooks
4. Add integration tests for new endpoints
5. Update this README if adding new test categories