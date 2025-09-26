import { User, RefreshToken, ResetToken, EmailVerificationToken } from '../../src/models';
import * as argon2 from 'argon2';

describe('MongoDB Models Tests', () => {
  describe('User Model', () => {
    it('should create a user successfully', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: await argon2.hash('password123')
      };

      const user = await User.create(userData);

      expect(user).toBeDefined();
      expect(user.name).toBe(userData.name);
      expect(user.email).toBe(userData.email);
      expect(user._id).toBeDefined();
      expect(user.createdAt).toBeDefined();
      expect(user.emailVerified).toBeNull();
    });

    it('should enforce unique email constraint', async () => {
      const userData = {
        name: 'Test User',
        email: 'unique@example.com',
        password: await argon2.hash('password123')
      };

      await User.create(userData);

      // Try to create another user with the same email
      await expect(User.create(userData)).rejects.toThrow();
    });

    it('should find user by email', async () => {
      const userData = {
        name: 'Find Me',
        email: 'findme@example.com',
        password: await argon2.hash('password123')
      };

      const createdUser = await User.create(userData);
      const foundUser = await User.findOne({ email: userData.email });

      expect(foundUser).toBeDefined();
      expect(foundUser?._id.toString()).toBe(createdUser._id.toString());
    });

    it('should update user email verification', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'verify@example.com',
        password: await argon2.hash('password123')
      });

      const verificationDate = new Date();
      await User.findByIdAndUpdate(user._id, { emailVerified: verificationDate });

      const updatedUser = await User.findById(user._id);
      expect(updatedUser?.emailVerified).toBeDefined();
    });
  });

  describe('RefreshToken Model', () => {
    it('should create refresh token for user', async () => {
      const user = await User.create({
        name: 'Token User',
        email: 'token@example.com',
        password: await argon2.hash('password123')
      });

      const tokenData = {
        token: 'refresh_token_123',
        userId: user._id
      };

      const refreshToken = await RefreshToken.create(tokenData);

      expect(refreshToken).toBeDefined();
      expect(refreshToken.token).toBe(tokenData.token);
      expect(refreshToken.userId.toString()).toBe(user._id.toString());
      expect(refreshToken.createdAt).toBeDefined();
    });

    it('should enforce unique token constraint', async () => {
      const user = await User.create({
        name: 'Token User',
        email: 'token2@example.com',
        password: await argon2.hash('password123')
      });

      const tokenData = {
        token: 'unique_refresh_token',
        userId: user._id
      };

      await RefreshToken.create(tokenData);

      // Try to create another refresh token with the same token
      await expect(RefreshToken.create(tokenData)).rejects.toThrow();
    });

    it('should delete user refresh tokens', async () => {
      const user = await User.create({
        name: 'Token User',
        email: 'token3@example.com',
        password: await argon2.hash('password123')
      });

      // Create multiple refresh tokens for the user
      await RefreshToken.create({ token: 'token1', userId: user._id });
      await RefreshToken.create({ token: 'token2', userId: user._id });

      const deleteResult = await RefreshToken.deleteMany({ userId: user._id });
      expect(deleteResult.deletedCount).toBe(2);

      const remainingTokens = await RefreshToken.find({ userId: user._id });
      expect(remainingTokens).toHaveLength(0);
    });
  });

  describe('ResetToken Model', () => {
    it('should create reset token with expiration', async () => {
      const user = await User.create({
        name: 'Reset User',
        email: 'reset@example.com',
        password: await argon2.hash('password123')
      });

      const expiresAt = new Date(Date.now() + 3600000); // 1 hour
      const resetToken = await ResetToken.create({
        token: 'reset_token_123',
        expiresAt,
        userId: user._id
      });

      expect(resetToken).toBeDefined();
      expect(resetToken.token).toBe('reset_token_123');
      expect(resetToken.expiresAt).toEqual(expiresAt);
      expect(resetToken.userId.toString()).toBe(user._id.toString());
    });

    it('should find non-expired reset tokens', async () => {
      const user = await User.create({
        name: 'Reset User',
        email: 'reset2@example.com',
        password: await argon2.hash('password123')
      });

      const futureDate = new Date(Date.now() + 3600000);
      const pastDate = new Date(Date.now() - 3600000);

      await ResetToken.create({
        token: 'valid_token',
        expiresAt: futureDate,
        userId: user._id
      });

      await ResetToken.create({
        token: 'expired_token',
        expiresAt: pastDate,
        userId: user._id
      });

      const validToken = await ResetToken.findOne({
        token: 'valid_token',
        expiresAt: { $gt: new Date() }
      });

      const expiredToken = await ResetToken.findOne({
        token: 'expired_token',
        expiresAt: { $gt: new Date() }
      });

      expect(validToken).toBeDefined();
      expect(expiredToken).toBeNull();
    });
  });

  describe('EmailVerificationToken Model', () => {
    it('should create email verification token', async () => {
      const user = await User.create({
        name: 'Verify User',
        email: 'verify@example.com',
        password: await argon2.hash('password123')
      });

      const expiresAt = new Date(Date.now() + 3600000);
      const verificationToken = await EmailVerificationToken.create({
        token: 'verify_token_123',
        expiresAt,
        userId: user._id
      });

      expect(verificationToken).toBeDefined();
      expect(verificationToken.token).toBe('verify_token_123');
      expect(verificationToken.expiresAt).toEqual(expiresAt);
      expect(verificationToken.userId.toString()).toBe(user._id.toString());
    });

    it('should delete all verification tokens for user', async () => {
      const user = await User.create({
        name: 'Verify User',
        email: 'verify2@example.com',
        password: await argon2.hash('password123')
      });

      const expiresAt = new Date(Date.now() + 3600000);

      // Create multiple verification tokens
      await EmailVerificationToken.create({
        token: 'verify1',
        expiresAt,
        userId: user._id
      });

      await EmailVerificationToken.create({
        token: 'verify2',
        expiresAt,
        userId: user._id
      });

      const deleteResult = await EmailVerificationToken.deleteMany({ userId: user._id });
      expect(deleteResult.deletedCount).toBe(2);

      const remainingTokens = await EmailVerificationToken.find({ userId: user._id });
      expect(remainingTokens).toHaveLength(0);
    });
  });
});