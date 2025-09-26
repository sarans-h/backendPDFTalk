# 🧪 Testing Guide

## Overview

The TalkWithPdf Backend includes unit tests and integration tests. This guide covers the available test commands and test structure.

## Available Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage report  
npm run coverage

# Quick connectivity test
npm run test:fast
```

## Test Structure

### Unit Tests
**Location**: `__test__/unit/`

- `file.test.ts` - File utilities and operations
- `space.test.ts` - Space model validation  
- `utils.test.ts` - Token generation and sanitization
- `models.test.ts` - Database model tests

### Integration Tests  
**Location**: `__test__/integration/`

- `auth.test.ts` - Authentication API endpoints
- `space.test.ts` - Space management endpoints  
- `file.test.ts` - File upload and management endpoints

### Fast Test
**Location**: `__test__/fastTest.ts`

```bash
npm run test:fast
```

Quick MongoDB connectivity verification test.

## Test Configuration

Tests use:
- **Jest** as the test framework
- **MongoDB Memory Server** for isolated database testing
- **Supertest** for API endpoint testing  
- **Test setup file** at `__test__/setup/testSetup.ts`

## Test Coverage

The tests cover:
- **Authentication flows** - registration, login, logout
- **Space management** - creating and managing user workspaces  
- **File operations** - uploading and managing files
- **Model validation** - database schema and constraints
- **Utility functions** - token generation and sanitization

All tests use isolated test data and clean up after execution.
    const signupResponse = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'SecurePass123!'
      })
      .expect(201);

    // 2. Login user
    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test@example.com',
        password: 'SecurePass123!'
      })
      .expect(200);

    tokens = loginResponse.body.tokens;
    expect(tokens.accessToken).toBeDefined();

    // 3. Access protected resource
    await request(app)
      .get('/api/v1/spaces')
      .set('Authorization', `Bearer ${tokens.accessToken}`)
      .expect(200);

    // 4. Logout
    await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${tokens.accessToken}`)
      .expect(200);
  });
});
```

### File Upload Test
```typescript
describe('File Upload', () => {
  it('should upload file to specific space', async () => {
    // Create space first
    const spaceResponse = await request(app)
      .post('/api/v1/spaces')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Test Space' })
      .expect(201);

    const spaceId = spaceResponse.body.space.id;

    // Create test file
    const testPdfPath = path.join(__dirname, '../fixtures/test.pdf');
    fs.writeFileSync(testPdfPath, 'Fake PDF content');

    // Upload file to space
    const uploadResponse = await request(app)
      .post('/api/v1/files/upload')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('files', testPdfPath)
      .field('spaceId', spaceId)
      .field('description', 'Test document')
      .expect(201);

    expect(uploadResponse.body.files[0].space.id).toBe(spaceId);
    
    // Cleanup
    fs.unlinkSync(testPdfPath);
  });
});
```

## Coverage Reports

### Coverage Metrics
The project maintains 100% coverage across:
- **Statements**: Every executable statement
- **Branches**: Every conditional branch  
- **Functions**: Every function/method
- **Lines**: Every line of code

### Coverage Commands
```bash
# Generate coverage report
npm run coverage

# Open HTML coverage report
open coverage/lcov-report/index.html
```

### Coverage Configuration
```javascript
// jest.config.js
module.exports = {
  collectCoverageFrom: [
    'src/**/*.{ts,js}',
    '!src/**/*.d.ts',
    '!src/index.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
    }
  }
};
```

## Test Data Fixtures

### User Fixtures
```typescript
// Test user factory
export const createTestUser = async (overrides = {}) => {
  const userData = {
    name: 'Test User',
    email: `test-${Date.now()}@example.com`,
    password: 'SecurePass123!',
    ...overrides
  };
  
  const user = new User(userData);
  await user.save();
  return user;
};
```

### File Fixtures
```typescript
// Test file factory
export const createTestFile = (filename = 'test.pdf') => {
  const testFilePath = path.join(__dirname, 'fixtures', filename);
  
  if (!fs.existsSync(testFilePath)) {
    fs.writeFileSync(testFilePath, 'Test file content');
  }
  
  return testFilePath;
};
```

## Mocking Strategies

### Email Service Mock
```typescript
// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn((options, callback) => {
      callback(null, { messageId: 'test-message-id' });
    })
  }))
}));
```

### File System Mock
```typescript
// Mock fs operations for testing
jest.mock('fs', () => ({
  ...jest.requireActual('fs'),
  writeFileSync: jest.fn(),
  unlinkSync: jest.fn(),
  existsSync: jest.fn(() => true)
}));
```

## Error Testing

### Validation Error Tests
```typescript
describe('Validation Errors', () => {
  it('should reject invalid email format', async () => {
    const response = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        name: 'Test User',
        email: 'invalid-email',
        password: 'SecurePass123!'
      })
      .expect(400);

    expect(response.body.error).toContain('Invalid email format');
  });
});
```

### Authorization Error Tests
```typescript
describe('Authorization', () => {
  it('should return 403 for accessing other user\'s space', async () => {
    // Create space with one user
    const space = await createTestSpace(userA.id);
    
    // Try to access with different user
    await request(app)
      .get(`/api/v1/spaces/${space.id}`)
      .set('Authorization', `Bearer ${userBToken}`)
      .expect(403);
  });
});
```

## Performance Testing

### Load Testing Example
```typescript
describe('Performance Tests', () => {
  it('should handle multiple concurrent requests', async () => {
    const requests = Array(10).fill(null).map(() =>
      request(app)
        .get('/api/v1/spaces')
        .set('Authorization', `Bearer ${accessToken}`)
    );

    const responses = await Promise.all(requests);
    
    responses.forEach(response => {
      expect(response.status).toBe(200);
    });
  });
});
```

## Test Best Practices

### 1. **Descriptive Test Names**
```typescript
// Good
it('should return 403 when user tries to access another user\'s space', async () => {

// Avoid  
it('should return error', async () => {
```

### 2. **Arrange-Act-Assert Pattern**
```typescript
it('should create space with valid data', async () => {
  // Arrange
  const spaceData = { name: 'Test Space' };
  
  // Act
  const response = await request(app)
    .post('/api/v1/spaces')
    .send(spaceData);
  
  // Assert
  expect(response.status).toBe(201);
  expect(response.body.space.name).toBe(spaceData.name);
});
```

### 3. **Test Independence**
```typescript
// Each test should be independent
describe('Space Tests', () => {
  beforeEach(async () => {
    // Clean slate for each test
    await Space.deleteMany({});
    await User.deleteMany({});
  });
});
```

### 4. **Test Edge Cases**
```typescript
describe('Edge Cases', () => {
  it('should handle empty space name gracefully', async () => {
    // Test boundary conditions
  });
  
  it('should handle maximum file size limit', async () => {
    // Test limits
  });
});
```

## Debugging Tests

### Debug Configuration
```json
// .vscode/launch.json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Jest Tests",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand"],
  "console": "integratedTerminal"
}
```

### Debug Commands
```bash
# Debug specific test
npm test -- --testNamePattern="should create space" --detectOpenHandles

# Run with increased timeout for debugging
npm test -- --testTimeout=30000

# Run single test file with verbose output
npm test -- __test__/unit/space.test.ts --verbose
```

## Local Testing

### Test Execution
The testing suite covers all implemented features.
      - run: npm run coverage
```

## Test Maintenance

### Regular Tasks
- ✅ Update test data when models change
- ✅ Review and remove obsolete tests
- ✅ Ensure new features have corresponding tests
- ✅ Monitor test execution time
- ✅ Update mocks when dependencies change

### Test Refactoring
```typescript
// Extract common setup into helper functions
const setupAuthenticatedUser = async () => {
  const user = await createTestUser();
  const tokens = generateTokens(user.id);
  return { user, tokens };
};

// Use in multiple tests
describe('Protected Endpoints', () => {
  let authContext: any;
  
  beforeEach(async () => {
    authContext = await setupAuthenticatedUser();
  });
});
```

This testing setup provides:
- ✅ **Confidence**: Test coverage provides confidence in changes
- ✅ **Quick Feedback**: Fast test execution
- ✅ **Regression Prevention**: Tests catch breaking changes early
- ✅ **Documentation**: Tests serve as living documentation
- ✅ **Quality Assurance**: Maintains code quality standards