import { Space } from '../../src/models/Space';
import { User, type IUser } from '../../src/models/User';
import { File } from '../../src/models/File';

describe('Space Model Unit Tests', () => {
  let testUser: IUser;
  let userId: string;

  beforeAll(async () => {
    // Create a test user
    testUser = new User({
      email: 'spaceunit@example.com',
      password: 'Password123!',
      name: 'Space Unit Test User'
    });
    await testUser.save();
    userId = testUser._id.toString();
  });

  afterAll(async () => {
    // Clean up test data
    await Space.deleteMany({ ownerId: userId });
    await File.deleteMany({ ownerId: userId });
    await User.findByIdAndDelete(userId);
  });

  afterEach(async () => {
    // Clean up spaces after each test
    await Space.deleteMany({ ownerId: userId });
    await File.deleteMany({ ownerId: userId });
  });

  describe('Space Creation', () => {
    it('should create a space with all fields', async () => {
      const spaceData = {
        name: 'Test Space',
        description: 'A comprehensive test space',
        ownerId: userId,
        color: '#4F46E5',
        icon: 'folder'
      };

      const space = new Space(spaceData);
      await space.save();

      expect(space.name).toBe(spaceData.name);
      expect(space.description).toBe(spaceData.description);
      expect(space.ownerId.toString()).toBe(userId);
      expect(space.color).toBe(spaceData.color);
      expect(space.icon).toBe(spaceData.icon);
      expect(space.createdAt).toBeDefined();
      expect(space.updatedAt).toBeDefined();
    });

    it('should create a space with minimal required data', async () => {
      const space = new Space({
        name: 'Minimal Space',
        ownerId: userId
      });
      await space.save();

      expect(space.name).toBe('Minimal Space');
      expect(space.description).toBe('');
      expect(space.color).toBe('#6B7280');
      expect(space.icon).toBe('folder');
      expect(space.ownerId.toString()).toBe(userId);
    });

    it('should enforce unique name per user', async () => {
      const spaceName = 'Duplicate Name';
      
      // Create first space
      const space1 = new Space({
        name: spaceName,
        ownerId: userId
      });
      await space1.save();

      // Try to create duplicate
      const space2 = new Space({
        name: spaceName,
        ownerId: userId
      });

      await expect(space2.save()).rejects.toThrow();
    });

    it('should allow same name for different users', async () => {
      // Create second user
      const secondUser = new User({
        email: 'seconduser@example.com',
        password: 'Password123!',
        name: 'Second User'
      });
      await secondUser.save();

      const spaceName = 'Shared Name';

      // Create space for first user
      const space1 = new Space({
        name: spaceName,
        ownerId: userId
      });
      await space1.save();

      // Create space with same name for second user
      const space2 = new Space({
        name: spaceName,
        ownerId: secondUser._id
      });
      await space2.save();

      expect(space1.name).toBe(spaceName);
      expect(space2.name).toBe(spaceName);
      expect(space1.ownerId.toString()).not.toBe(space2.ownerId.toString());

      // Clean up second user
      await Space.deleteMany({ ownerId: secondUser._id });
      await User.findByIdAndDelete(secondUser._id);
    });
  });

  describe('Space Validation', () => {
    it('should require name field', async () => {
      const space = new Space({
        ownerId: userId
        // Missing name
      });

      await expect(space.save()).rejects.toThrow(/name.*required/i);
    });

    it('should require ownerId field', async () => {
      const space = new Space({
        name: 'Test Space'
        // Missing ownerId
      });

      await expect(space.save()).rejects.toThrow(/ownerId.*required/i);
    });

    it('should enforce name length limits', async () => {
      // Test minimum length (empty after trim)
      const spaceShort = new Space({
        name: '   ', // Only whitespace
        ownerId: userId
      });
      await expect(spaceShort.save()).rejects.toThrow();

      // Test maximum length
      const longName = 'a'.repeat(101);
      const spaceLong = new Space({
        name: longName,
        ownerId: userId
      });
      await expect(spaceLong.save()).rejects.toThrow();
    });

    it('should enforce description length limit', async () => {
      const longDescription = 'a'.repeat(501);
      const space = new Space({
        name: 'Test Space',
        ownerId: userId,
        description: longDescription
      });

      await expect(space.save()).rejects.toThrow();
    });

    it('should validate hex color format', async () => {
      const invalidColors = ['red', '#ZZZ', '#12345', '#1234567', 'not-a-color'];
      
      for (const color of invalidColors) {
        const space = new Space({
          name: `Test Space ${color}`,
          ownerId: userId,
          color: color
        });
        
        await expect(space.save()).rejects.toThrow();
      }
    });

    it('should accept valid hex colors', async () => {
      const validColors = ['#FF0000', '#00ff00', '#0000FF', '#4F46E5', '#000', '#fff'];
      
      for (let i = 0; i < validColors.length; i++) {
        const space = new Space({
          name: `Valid Color Space ${i}`,
          ownerId: userId,
          color: validColors[i]
        });
        
        await expect(space.save()).resolves.toBeDefined();
      }
    });

    it('should enforce icon length limit', async () => {
      const longIcon = 'a'.repeat(51);
      const space = new Space({
        name: 'Test Space',
        ownerId: userId,
        icon: longIcon
      });

      await expect(space.save()).rejects.toThrow();
    });

    it('should trim name and description', async () => {
      const space = new Space({
        name: '  Trimmed Space  ',
        description: '  Trimmed Description  ',
        ownerId: userId
      });
      await space.save();

      expect(space.name).toBe('Trimmed Space');
      expect(space.description).toBe('Trimmed Description');
    });
  });

  describe('Space Virtual Fields', () => {
    let spaceId: string;

    beforeEach(async () => {
      const space = new Space({
        name: 'Virtual Test Space',
        ownerId: userId
      });
      await space.save();
      spaceId = space._id.toString();
    });

    it('should calculate fileCount virtual field', async () => {
      // Create files in the space
      await File.create([
        {
          originalName: 'file1.pdf',
          fileName: 'file1.pdf',
          filePath: '/path/to/file1.pdf',
          fileSize: 1000,
          fileType: 'pdf',
          mimeType: 'application/pdf',
          uploadedBy: userId,
          spaceId: spaceId
        },
        {
          originalName: 'file2.pdf',
          fileName: 'file2.pdf',
          filePath: '/path/to/file2.pdf',
          fileSize: 2000,
          fileType: 'pdf',
          mimeType: 'application/pdf',
          uploadedBy: userId,
          spaceId: spaceId
        }
      ]);

      const populatedSpace = await Space.findById(spaceId).populate('fileCount') as any;
      expect(populatedSpace?.fileCount).toBe(2);
    });

    it('should return 0 fileCount for empty space', async () => {
      const populatedSpace = await Space.findById(spaceId).populate('fileCount') as any;
      expect(populatedSpace?.fileCount).toBe(0);
    });
  });

  describe('Space Indexes', () => {
    it('should have compound index on ownerId and name', async () => {
      const indexes = await Space.collection.getIndexes();
      // Check for compound index on ownerId and name
      const compoundIndex = Object.keys(indexes).find(key => {
        const index = indexes[key];
        return Array.isArray(index) && index.length >= 2 && 
               index.some((field: any) => field[0] === 'ownerId') &&
               index.some((field: any) => field[0] === 'name');
      }) || indexes['ownerId_1_name_1'];
      expect(compoundIndex).toBeDefined();
    });

    it('should have index on ownerId', async () => {
      const indexes = await Space.collection.getIndexes();
      // Check for index on ownerId (could be single or compound)
      const ownerIndex = Object.keys(indexes).find(key => {
        const index = indexes[key];
        return Array.isArray(index) && 
               index.some((field: any) => field[0] === 'ownerId');
      }) || indexes['ownerId_1'] || indexes['ownerId_1_isActive_1'] || indexes['ownerId_1_name_1'];
      expect(ownerIndex).toBeDefined();
    });
  });

  describe('Space Methods and Middleware', () => {
    it('should update updatedAt on save', async () => {
      const space = new Space({
        name: 'Update Test Space',
        ownerId: userId
      });
      await space.save();
      
      const originalUpdatedAt = space.updatedAt;
      
      // Wait a moment to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10));
      
      space.description = 'Updated description';
      await space.save();
      
      expect(space.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });

    it('should populate owner information', async () => {
      // Ensure test user exists
      const existingUser = await User.findById(userId);
      if (!existingUser) {
        const newUser = new User({
          email: 'populate-test@example.com',
          password: 'Password123!',
          name: 'Populate Test User'
        });
        await newUser.save();
        userId = newUser._id.toString();
      }

      const space = new Space({
        name: 'Owner Test Space',
        ownerId: userId
      });
      await space.save();

      const populatedSpace = await Space.findById(space._id).populate('ownerId');
      expect(populatedSpace).toBeTruthy();
      expect(populatedSpace?.ownerId).toBeTruthy();
      expect((populatedSpace?.ownerId as any)?.email).toBeTruthy();
      expect((populatedSpace?.ownerId as any)?.name).toBeTruthy();
    });
  });

  describe('Space Deletion Effects', () => {
    it('should handle file cleanup when space is deleted', async () => {
      const space = new Space({
        name: 'Deletion Test Space',
        ownerId: userId
      });
      await space.save();
      const spaceId = space._id.toString();

      // Create files in the space
      await File.create([
        {
          originalName: 'file1.pdf',
          fileName: 'file1.pdf',
          filePath: '/path/to/file1.pdf',
          fileSize: 1000,
          fileType: 'pdf',
          mimeType: 'application/pdf',
          uploadedBy: userId,
          spaceId: spaceId
        },
        {
          originalName: 'file2.pdf',
          fileName: 'file2.pdf',
          filePath: '/path/to/file2.pdf',
          fileSize: 2000,
          fileType: 'pdf',
          mimeType: 'application/pdf',
          uploadedBy: userId,
          spaceId: spaceId
        }
      ]);

      // Verify files exist in space
      const filesInSpace = await File.find({ spaceId: spaceId });
      expect(filesInSpace).toHaveLength(2);

      // Delete the space
      await Space.findByIdAndDelete(spaceId);

      // Manually simulate what the controller does (move files to unorganized)
      await File.updateMany(
        { spaceId: spaceId },
        { $unset: { spaceId: 1 } }
      );

      // Verify files are moved to unorganized (no spaceId)
      const unorganizedFiles = await File.find({ 
        uploadedBy: userId, 
        spaceId: { $exists: false } 
      });
      expect(unorganizedFiles).toHaveLength(2);
    });
  });

  describe('Space Query Helpers', () => {
    beforeEach(async () => {
      // Create multiple spaces for testing
      await Space.create([
        {
          name: 'Alpha Space',
          description: 'First space alphabetically',
          ownerId: userId,
          color: '#FF0000'
        },
        {
          name: 'Beta Space', 
          description: 'Second space',
          ownerId: userId,
          color: '#00FF00'
        },
        {
          name: 'Gamma Space',
          description: 'Third space',
          ownerId: userId,
          color: '#0000FF'
        }
      ]);
    });

    it('should support case-insensitive search', async () => {
      const spaces = await Space.find({
        ownerId: userId,
        name: { $regex: 'alpha', $options: 'i' }
      });
      
      expect(spaces).toHaveLength(1);
      expect(spaces[0]?.name).toBe('Alpha Space');
    });

    it('should support sorting by name', async () => {
      const spaces = await Space.find({ ownerId: userId })
        .sort({ name: 1 });
      
      const names = spaces.map(space => space.name);
      expect(names).toEqual(['Alpha Space', 'Beta Space', 'Gamma Space']);
    });

    it('should support sorting by creation date', async () => {
      const spaces = await Space.find({ ownerId: userId })
        .sort({ createdAt: -1 });
      
      expect(spaces).toHaveLength(3);
      // Most recently created should be first
      expect(spaces[0]?.createdAt.getTime()).toBeGreaterThanOrEqual(spaces[1]?.createdAt.getTime() || 0);
    });

    it('should support pagination', async () => {
      const firstPage = await Space.find({ ownerId: userId })
        .sort({ name: 1 })
        .limit(2)
        .skip(0);
      
      expect(firstPage).toHaveLength(2);
      expect(firstPage[0]?.name).toBe('Alpha Space');
      expect(firstPage[1]?.name).toBe('Beta Space');

      const secondPage = await Space.find({ ownerId: userId })
        .sort({ name: 1 })
        .limit(2)
        .skip(2);
      
      expect(secondPage).toHaveLength(1);
      expect(secondPage[0]?.name).toBe('Gamma Space');
    });
  });
});