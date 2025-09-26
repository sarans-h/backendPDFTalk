import { createAccessToken, createRefreshToken } from '../../src/utils/generateTokens.util';
import { sanitize } from '../../src/utils/sanitize.util';
import jwt from 'jsonwebtoken';
import config from '../../src/config/config';

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
const { verify } = jwt;

describe('Utility Functions Tests', () => {
  describe('Token Generation', () => {
    it('should generate valid access token', () => {
      const userId = '507f1f77bcf86cd799439011';
      const accessToken = createAccessToken(userId);

      expect(accessToken).toBeDefined();
      expect(typeof accessToken).toBe('string');

      // Verify token can be decoded
      const decoded = verify(accessToken, config.jwt.access_token.secret) as any;
      expect(decoded.userId).toBe(userId);
    });

    it('should generate valid refresh token', () => {
      const userId = '507f1f77bcf86cd799439011';
      const refreshToken = createRefreshToken(userId);

      expect(refreshToken).toBeDefined();
      expect(typeof refreshToken).toBe('string');

      // Verify token can be decoded
      const decoded = verify(refreshToken, config.jwt.refresh_token.secret) as any;
      expect(decoded.userId).toBe(userId);
    });
  });

  describe('XSS Sanitization', () => {
    it('should sanitize malicious script tags', () => {
      const maliciousInput = '<script>alert("xss")</script>Hello World';
      const sanitized = sanitize(maliciousInput);

      expect(sanitized).not.toContain('<script>');
      expect(sanitized).toContain('Hello World');
    });

    it('should sanitize objects recursively', () => {
      const maliciousObject = {
        name: '<script>alert("xss")</script>John',
        email: 'john@example.com',
        nested: {
          field: '<img src="x" onerror="alert(1)">'
        }
      };

      const sanitized = sanitize(maliciousObject);

      expect(sanitized.name).not.toContain('<script>');
      expect(sanitized.name).toContain('John');
      expect(sanitized.email).toBe('john@example.com');
      expect(sanitized.nested.field).toContain('&lt;'); // XSS library escapes HTML tags
    });

    it('should sanitize arrays', () => {
      const maliciousArray = [
        '<script>alert("xss")</script>',
        'safe content',
        { field: '<iframe src="javascript:alert(1)"></iframe>' }
      ];

      const sanitized = sanitize(maliciousArray);

      expect(sanitized[0]).not.toContain('<script>');
      expect(sanitized[1]).toBe('safe content');
      expect((sanitized[2] as any).field).toContain('&lt;'); // XSS library escapes HTML tags
    });

    it('should handle null and undefined values', () => {
      expect(sanitize(null)).toBeNull();
      expect(sanitize(undefined)).toBeUndefined();
      expect(sanitize('')).toBe('');
    });
  });
});