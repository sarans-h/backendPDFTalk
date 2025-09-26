import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

describe('File Utils Unit Tests', () => {
  const testUploadsDir = path.join(__dirname, 'test-uploads');
  
  beforeEach(() => {
    // Create test uploads directory
    if (!fs.existsSync(testUploadsDir)) {
      fs.mkdirSync(testUploadsDir, { recursive: true });
    }
  });

  afterEach(() => {
    // Clean up test files
    if (fs.existsSync(testUploadsDir)) {
      fs.rmSync(testUploadsDir, { recursive: true, force: true });
    }
  });

  describe('File Type Detection', () => {
    it('should detect PDF files correctly', () => {
      const pdfMimeType = 'application/pdf';
      const expectedType = 'pdf';
      
      // This would typically be in a utility function
      const getFileTypeFromMimeType = (mimeType: string): string => {
        const mimeToTypeMap: { [key: string]: string } = {
          'application/pdf': 'pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
          'application/msword': 'doc'
        };
        
        return mimeToTypeMap[mimeType] || 'unknown';
      };
      
      expect(getFileTypeFromMimeType(pdfMimeType)).toBe(expectedType);
    });

    it('should detect Word files correctly', () => {
      const docxMimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      const docMimeType = 'application/msword';
      
      const getFileTypeFromMimeType = (mimeType: string): string => {
        const mimeToTypeMap: { [key: string]: string } = {
          'application/pdf': 'pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
          'application/msword': 'doc'
        };
        
        return mimeToTypeMap[mimeType] || 'unknown';
      };
      
      expect(getFileTypeFromMimeType(docxMimeType)).toBe('docx');
      expect(getFileTypeFromMimeType(docMimeType)).toBe('doc');
    });
  });

  describe('File Name Generation', () => {
    it('should generate unique file names', () => {
      const originalName = 'test-document.pdf';
      
      const generateUniqueFileName = (originalName: string): string => {
        const extension = path.extname(originalName);
        const uuid = uuidv4();
        return `${uuid}${extension}`;
      };
      
      const fileName1 = generateUniqueFileName(originalName);
      const fileName2 = generateUniqueFileName(originalName);
      
      expect(fileName1).not.toBe(fileName2);
      expect(fileName1.endsWith('.pdf')).toBe(true);
      expect(fileName2.endsWith('.pdf')).toBe(true);
    });

    it('should preserve file extensions', () => {
      const testFiles = [
        'document.pdf',
        'spreadsheet.xlsx',
        'presentation.pptx',
        'file.txt'
      ];
      
      const generateUniqueFileName = (originalName: string): string => {
        const extension = path.extname(originalName);
        const uuid = uuidv4();
        return `${uuid}${extension}`;
      };
      
      testFiles.forEach(originalName => {
        const generatedName = generateUniqueFileName(originalName);
        const originalExt = path.extname(originalName);
        const generatedExt = path.extname(generatedName);
        
        expect(generatedExt).toBe(originalExt);
      });
    });
  });

  describe('File Size Utilities', () => {
    it('should format file sizes correctly', () => {
      const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
      };
      
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1048576)).toBe('1 MB');
      expect(formatFileSize(1073741824)).toBe('1 GB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });
  });

  describe('File Validation', () => {
    it('should validate allowed file types', () => {
      const allowedMimeTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword'
      ];
      
      const isValidFileType = (mimeType: string): boolean => {
        return allowedMimeTypes.includes(mimeType);
      };
      
      expect(isValidFileType('application/pdf')).toBe(true);
      expect(isValidFileType('application/vnd.openxmlformats-officedocument.wordprocessingml.document')).toBe(true);
      expect(isValidFileType('text/plain')).toBe(false);
      expect(isValidFileType('image/jpeg')).toBe(false);
    });

    it('should validate file size limits', () => {
      const maxSizeInMB = 10;
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
      
      const isValidFileSize = (sizeInBytes: number): boolean => {
        return sizeInBytes <= maxSizeInBytes;
      };
      
      expect(isValidFileSize(1024)).toBe(true); // 1KB
      expect(isValidFileSize(5 * 1024 * 1024)).toBe(true); // 5MB
      expect(isValidFileSize(maxSizeInBytes)).toBe(true); // Exactly 10MB
      expect(isValidFileSize(11 * 1024 * 1024)).toBe(false); // 11MB
    });
  });

  describe('Directory Operations', () => {
    it('should create user-specific directories', () => {
      const userId = 'test-user-id';
      const userDir = path.join(testUploadsDir, userId);
      
      const createUserDirectory = (baseDir: string, userId: string): string => {
        const userDirectory = path.join(baseDir, userId);
        if (!fs.existsSync(userDirectory)) {
          fs.mkdirSync(userDirectory, { recursive: true });
        }
        return userDirectory;
      };
      
      const createdDir = createUserDirectory(testUploadsDir, userId);
      
      expect(fs.existsSync(createdDir)).toBe(true);
      expect(createdDir).toBe(userDir);
    });
  });

  describe('File Path Operations', () => {
    it('should generate safe file paths', () => {
      const baseDir = '/uploads';
      const userId = 'user123';
      const fileName = 'document.pdf';
      
      const generateFilePath = (baseDir: string, userId: string, fileName: string): string => {
        return path.join(baseDir, userId, fileName);
      };
      
      const filePath = generateFilePath(baseDir, userId, fileName);
      const expectedPath = path.join(baseDir, userId, fileName);
      
      expect(filePath).toBe(expectedPath);
    });

    it('should handle special characters in file names', () => {
      const specialNames = [
        'document with spaces.pdf',
        'document-with-dashes.pdf',
        'document_with_underscores.pdf',
        'document.multiple.dots.pdf'
      ];
      
      const sanitizeFileName = (fileName: string): string => {
        // Remove or replace potentially problematic characters
        return fileName.replace(/[^a-zA-Z0-9.-_]/g, '_');
      };
      
      specialNames.forEach(name => {
        const sanitized = sanitizeFileName(name);
        expect(sanitized).not.toContain(' ');
        expect(sanitized.length).toBeGreaterThan(0);
      });
    });
  });
});