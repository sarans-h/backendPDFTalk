import request from 'supertest';
import app from '../../src/app';
import { User, Space, File } from '../../src/models';
import { createAccessToken, createRefreshToken } from '../../src/utils/generateTokens.util';
import mongoose from 'mongoose';

// Helper function to generate token pair
const generateTokens = (userId: string) => ({
  accessToken: createAccessToken(userId),
  refreshToken: createRefreshToken(userId)
});

describe('Space API Integration Tests', () => {
  let userTokens: { accessToken: string; refreshToken: string };
  let userId: string;
  let secondUserTokens: { accessToken: string; refreshToken: string };
  let secondUserId: string;

  beforeAll(async () => {
    // Create test user
    const testUser = new User({
      email: 'spacetest@example.com',
      password: 'Password123!',
      name: 'Space Test User'
    });
    await testUser.save();
    userId = testUser._id.toString();
    userTokens = generateTokens(testUser._id.toString());

    // Create second test user for ownership tests
    const secondUser = new User({
      email: 'spacetest2@example.com',
      password: 'Password123!',
      name: 'Second Test User'
    });
    await secondUser.save();
    secondUserId = secondUser._id.toString();
    secondUserTokens = generateTokens(secondUser._id.toString());
  });

  afterAll(async () => {
    // Clean up test data
    await Space.deleteMany({ ownerId: { $in: [userId, secondUserId] } });
    await File.deleteMany({ ownerId: { $in: [userId, secondUserId] } });
    await User.findByIdAndDelete(userId);
    await User.findByIdAndDelete(secondUserId);
  });

  afterEach(async () => {
    // Clean up spaces after each test
    await Space.deleteMany({ ownerId: { $in: [userId, secondUserId] } });
    await File.deleteMany({ ownerId: { $in: [userId, secondUserId] } });
  });

  describe('POST /api/v1/spaces', () => {
    it('should create a new space with valid data', async () => {
      const spaceData = {
        name: 'Test Space',
        description: 'A test space for integration testing',
        color: '#4F46E5',
        icon: 'folder'
      };

      const response = await request(app)
        .post('/api/v1/spaces')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send(spaceData)
        .expect(201);

      expect(response.body).toHaveProperty('space');
      expect(response.body.space).toMatchObject({
        name: spaceData.name,
        description: spaceData.description,
        color: spaceData.color,
        icon: spaceData.icon
      });
      expect(response.body.space).toHaveProperty('id');
      expect(response.body.space).toHaveProperty('ownerId', userId);
      expect(response.body.space).toHaveProperty('fileCount', 0);
    });

    it('should create a space with minimal data (name only)', async () => {
      const spaceData = {
        name: 'Minimal Space'
      };

      const response = await request(app)
        .post('/api/v1/spaces')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send(spaceData)
        .expect(201);

      expect(response.body.space).toMatchObject({
        name: spaceData.name,
        description: '',
        color: '#6B7280',
        icon: 'folder'
      });
    });

    it('should reject space creation without authentication', async () => {
      const spaceData = {
        name: 'Unauthorized Space'
      };

      await request(app)
        .post('/api/v1/spaces')
        .send(spaceData)
        .expect(401);
    });

    it('should reject space creation with invalid data', async () => {
      const invalidData = {
        name: '', // Empty name
        color: 'invalid-color', // Invalid hex color
        description: 'a'.repeat(501) // Too long description
      };

      await request(app)
        .post('/api/v1/spaces')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send(invalidData)
        .expect(400);
    });

    it('should reject duplicate space names for the same user', async () => {
      const spaceData = {
        name: 'Duplicate Test'
      };

      // Create first space
      await request(app)
        .post('/api/v1/spaces')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send(spaceData)
        .expect(201);

      // Try to create duplicate
      await request(app)
        .post('/api/v1/spaces')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send(spaceData)
        .expect(409);
    });

    it('should allow duplicate space names for different users', async () => {
      const spaceData = {
        name: 'Shared Name'
      };

      // Create space for first user
      await request(app)
        .post('/api/v1/spaces')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send(spaceData)
        .expect(201);

      // Create space with same name for second user
      await request(app)
        .post('/api/v1/spaces')
        .set('Authorization', `Bearer ${secondUserTokens.accessToken}`)
        .send(spaceData)
        .expect(201);
    });
  });

  describe('GET /api/v1/spaces', () => {
    beforeEach(async () => {
      // Create test spaces
      await Space.create([
        {
          name: 'Alpha Space',
          description: 'First space',
          ownerId: userId,
          color: '#4F46E5'
        },
        {
          name: 'Beta Space',
          description: 'Second space',
          ownerId: userId,
          color: '#EF4444'
        },
        {
          name: 'Charlie Space',
          description: 'Third space',
          ownerId: userId,
          color: '#10B981'
        }
      ]);
    });

    it('should get user spaces with default pagination', async () => {
      const response = await request(app)
        .get('/api/v1/spaces')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('spaces');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.spaces).toHaveLength(3);
      expect(response.body.pagination).toMatchObject({
        currentPage: 1,
        totalPages: 1,
        totalSpaces: 3,
        hasNext: false,
        hasPrev: false
      });
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/v1/spaces?page=1&limit=2')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      expect(response.body.spaces).toHaveLength(2);
      expect(response.body.pagination).toMatchObject({
        currentPage: 1,
        totalPages: 2,
        totalSpaces: 3,
        hasNext: true,
        hasPrev: false
      });
    });

    it('should support search functionality', async () => {
      const response = await request(app)
        .get('/api/v1/spaces?search=Alpha')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      expect(response.body.spaces).toHaveLength(1);
      expect(response.body.spaces[0].name).toBe('Alpha Space');
    });

    it('should support sorting', async () => {
      const response = await request(app)
        .get('/api/v1/spaces?sortBy=name&sortOrder=asc')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      const names = response.body.spaces.map((space: any) => space.name);
      expect(names).toEqual(['Alpha Space', 'Beta Space', 'Charlie Space']);
    });

    it('should only return spaces owned by the authenticated user', async () => {
      // Create space for second user
      await Space.create({
        name: 'Other User Space',
        ownerId: secondUserId
      });

      const response = await request(app)
        .get('/api/v1/spaces')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      expect(response.body.spaces).toHaveLength(3);
      response.body.spaces.forEach((space: any) => {
        expect(space.ownerId).toBe(userId);
      });
    });

    it('should require authentication', async () => {
      await request(app)
        .get('/api/v1/spaces')
        .expect(401);
    });
  });

  describe('GET /api/v1/spaces/:spaceId', () => {
    let spaceId: string;

    beforeEach(async () => {
      const space = await Space.create({
        name: 'Test Space',
        description: 'A space for testing',
        ownerId: userId,
        color: '#4F46E5'
      });
      spaceId = space._id.toString();
    });

    it('should get a specific space by ID', async () => {
      const response = await request(app)
        .get(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('space');
      expect(response.body.space).toMatchObject({
        id: spaceId,
        name: 'Test Space',
        description: 'A space for testing',
        ownerId: userId,
        color: '#4F46E5'
      });
    });

    it('should return 404 for non-existent space', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      
      await request(app)
        .get(`/api/v1/spaces/${fakeId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(404);
    });

    it('should return 403 for space owned by another user', async () => {
      await request(app)
        .get(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${secondUserTokens.accessToken}`)
        .expect(403);
    });

    it('should require authentication', async () => {
      await request(app)
        .get(`/api/v1/spaces/${spaceId}`)
        .expect(401);
    });

    it('should reject invalid space ID format', async () => {
      await request(app)
        .get('/api/v1/spaces/invalid-id')
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(400);
    });
  });

  describe('PUT /api/v1/spaces/:spaceId', () => {
    let spaceId: string;

    beforeEach(async () => {
      const space = await Space.create({
        name: 'Original Space',
        description: 'Original description',
        ownerId: userId,
        color: '#4F46E5'
      });
      spaceId = space._id.toString();
    });

    it('should update space with valid data', async () => {
      const updateData = {
        name: 'Updated Space',
        description: 'Updated description',
        color: '#EF4444',
        icon: 'star'
      };

      const response = await request(app)
        .put(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.space).toMatchObject(updateData);
    });

    it('should update space with partial data', async () => {
      const updateData = {
        name: 'Partially Updated'
      };

      const response = await request(app)
        .put(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.space.name).toBe('Partially Updated');
      expect(response.body.space.description).toBe('Original description');
    });

    it('should return 404 for non-existent space', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      
      await request(app)
        .put(`/api/v1/spaces/${fakeId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send({ name: 'Updated' })
        .expect(404);
    });

    it('should return 403 for space owned by another user', async () => {
      await request(app)
        .put(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${secondUserTokens.accessToken}`)
        .send({ name: 'Unauthorized Update' })
        .expect(403);
    });

    it('should reject invalid update data', async () => {
      const invalidData = {
        name: '', // Empty name
        color: 'invalid'
      };

      await request(app)
        .put(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send(invalidData)
        .expect(400);
    });

    it('should require at least one field to update', async () => {
      await request(app)
        .put(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .send({})
        .expect(400);
    });
  });

  describe('DELETE /api/v1/spaces/:spaceId', () => {
    let spaceId: string;

    beforeEach(async () => {
      const space = await Space.create({
        name: 'Space to Delete',
        ownerId: userId
      });
      spaceId = space._id.toString();
    });

    it('should delete an empty space', async () => {
      const response = await request(app)
        .delete(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Space deleted successfully');

      // Verify space is deleted
      const deletedSpace = await Space.findById(spaceId);
      expect(deletedSpace).toBeNull();
    });

    it('should delete space and move files to unorganized', async () => {
      // Create files in the space
      await File.create([
        {
          originalName: 'test1.pdf',
          fileName: 'test1.pdf',
          filePath: '/path/to/test1.pdf',
          fileSize: 1000,
          mimeType: 'application/pdf',
          fileType: 'pdf',
          uploadedBy: userId,
          spaceId: spaceId
        },
        {
          originalName: 'test2.pdf',
          fileName: 'test2.pdf',
          filePath: '/path/to/test2.pdf',
          fileSize: 2000,
          mimeType: 'application/pdf',
          fileType: 'pdf',
          uploadedBy: userId,
          spaceId: spaceId
        }
      ]);

      await request(app)
        .delete(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      // Verify files are moved to unorganized (spaceId set to null)
      const unorganizedFiles = await File.find({ 
        uploadedBy: userId, 
        $or: [
          { spaceId: { $exists: false } },
          { spaceId: null }
        ]
      });
      expect(unorganizedFiles).toHaveLength(2);
    });

    it('should return 404 for non-existent space', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      
      await request(app)
        .delete(`/api/v1/spaces/${fakeId}`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(404);
    });

    it('should return 403 for space owned by another user', async () => {
      await request(app)
        .delete(`/api/v1/spaces/${spaceId}`)
        .set('Authorization', `Bearer ${secondUserTokens.accessToken}`)
        .expect(403);
    });
  });

  describe('GET /api/v1/spaces/:spaceId/files', () => {
    let spaceId: string;

    beforeEach(async () => {
      const space = await Space.create({
        name: 'Files Test Space',
        ownerId: userId
      });
      spaceId = space._id.toString();

      // Create test files
      await File.create([
        {
          originalName: 'document1.pdf',
          fileName: 'doc1.pdf',
          filePath: '/path/to/doc1.pdf',
          fileSize: 1000,
          mimeType: 'application/pdf',
          fileType: 'pdf',
          uploadedBy: userId,
          spaceId: spaceId,
          description: 'First document'
        },
        {
          originalName: 'document2.pdf',
          fileName: 'doc2.pdf',
          filePath: '/path/to/doc2.pdf',
          fileSize: 2000,
          mimeType: 'application/pdf',
          fileType: 'pdf',
          uploadedBy: userId,
          spaceId: spaceId,
          description: 'Second document'
        }
      ]);
    });

    it('should get files in a space', async () => {
      const response = await request(app)
        .get(`/api/v1/spaces/${spaceId}/files`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('files');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body).toHaveProperty('space');
      expect(response.body.files).toHaveLength(2);
      
      // Check file structure (should not include filePath)
      response.body.files.forEach((file: any) => {
        expect(file).toHaveProperty('id');
        expect(file).toHaveProperty('originalName');
        expect(file).toHaveProperty('fileName');
        expect(file).toHaveProperty('fileSize');
        expect(file).toHaveProperty('fileType');
        expect(file).not.toHaveProperty('filePath'); // Security check
      });
    });

    it('should support pagination for space files', async () => {
      const response = await request(app)
        .get(`/api/v1/spaces/${spaceId}/files?page=1&limit=1`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      expect(response.body.files).toHaveLength(1);
      expect(response.body.pagination).toMatchObject({
        currentPage: 1,
        totalPages: 2,
        totalFiles: 2,
        hasNext: true,
        hasPrev: false
      });
    });

    it('should filter files by type', async () => {
      // Create a doc file
      await File.create({
        originalName: 'document.docx',
        fileName: 'doc.docx',
        filePath: '/path/to/doc.docx',
        fileSize: 1500,
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        fileType: 'docx',
        uploadedBy: userId,
        spaceId: spaceId
      });

      const response = await request(app)
        .get(`/api/v1/spaces/${spaceId}/files?fileType=pdf`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(200);

      expect(response.body.files).toHaveLength(2);
      response.body.files.forEach((file: any) => {
        expect(file.fileType).toBe('pdf');
      });
    });

    it('should return 404 for non-existent space', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      
      await request(app)
        .get(`/api/v1/spaces/${fakeId}/files`)
        .set('Authorization', `Bearer ${userTokens.accessToken}`)
        .expect(404);
    });

    it('should return 403 for space owned by another user', async () => {
      await request(app)
        .get(`/api/v1/spaces/${spaceId}/files`)
        .set('Authorization', `Bearer ${secondUserTokens.accessToken}`)
        .expect(403);
    });
  });
});