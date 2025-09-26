import request from 'supertest';
import app from '../../src/app';
import { User, RefreshToken, EmailVerificationToken } from '../../src/models';
import * as argon2 from 'argon2';

describe('Authentication Integration Tests', () => {
  describe('POST /api/v1/auth/signup', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/v1/auth/signup')
        .send(userData)
        .expect(201);

      expect(response.body.message).toBe('New user created');

      // Verify user was created in database
      const user = await User.findOne({ email: userData.email });
      expect(user).toBeDefined();
      expect(user?.name).toBe(userData.username);
      expect(user?.email).toBe(userData.email);

      // Verify password is hashed
      const isPasswordValid = await argon2.verify(user!.password, userData.password);
      expect(isPasswordValid).toBe(true);

      // Verify email verification token was created
      const verificationToken = await EmailVerificationToken.findOne({ userId: user?._id });
      expect(verificationToken).toBeDefined();
    });

    it('should return conflict if email already exists', async () => {
      const userData = {
        username: 'testuser',
        email: 'existing@example.com',
        password: 'password123'
      };

      // Create user first
      await User.create({
        name: userData.username,
        email: userData.email,
        password: await argon2.hash(userData.password)
      });

      await request(app)
        .post('/api/v1/auth/signup')
        .send(userData)
        .expect(409);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/v1/auth/signup')
        .send({
          username: 'testuser'
          // missing email and password
        })
        .expect(400);

      expect(response.body.errors).toBeDefined();
    });
  });

  describe('POST /api/v1/auth/login', () => {
    let testUser: any;
    
    beforeEach(async () => {
      // Create a verified user for login tests
      testUser = await User.create({
        name: 'Login Test User',
        email: 'login@example.com',
        password: await argon2.hash('password123'),
        emailVerified: new Date()
      });
    });

    it('should login successfully with valid credentials', async () => {
      const loginData = {
        email: 'login@example.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.accessToken).toBeDefined();
      expect(typeof response.body.accessToken).toBe('string');

      // Verify refresh token was created in database
      const refreshToken = await RefreshToken.findOne({ userId: testUser._id });
      expect(refreshToken).toBeDefined();

      // Verify refresh token cookie was set
      const cookies = response.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies.some((cookie: string) => cookie.includes('jid='))).toBe(true);
    });

    it('should reject login with invalid password', async () => {
      const loginData = {
        email: 'login@example.com',
        password: 'wrongpassword'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.message).toBe('Invalid email or password!');
    });

    it('should reject login with non-existent email', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'password123'
      };

      await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);
    });

    it('should reject login with unverified email', async () => {
      // Create unverified user
      await User.create({
        name: 'Unverified User',
        email: 'unverified@example.com',
        password: await argon2.hash('password123')
        // emailVerified is null
      });

      const loginData = {
        email: 'unverified@example.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.message).toBe('Your email is not verified! Please confirm your email!');
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    let testUser: any;
    let refreshTokenValue: string;

    beforeEach(async () => {
      testUser = await User.create({
        name: 'Logout Test User',
        email: 'logout@example.com',
        password: await argon2.hash('password123'),
        emailVerified: new Date()
      });

      // Create refresh token
      const refreshToken = await RefreshToken.create({
        token: 'test_refresh_token',
        userId: testUser._id
      });
      refreshTokenValue = refreshToken.token;
    });

    it('should logout successfully and clear refresh token', async () => {
      await request(app)
        .post('/api/v1/auth/logout')
        .set('Cookie', [`jid=${refreshTokenValue}`])
        .expect(204);

      // Verify refresh token was deleted from database
      const refreshToken = await RefreshToken.findOne({ token: refreshTokenValue });
      expect(refreshToken).toBeNull();
    });

    it('should handle logout with no refresh token cookie', async () => {
      await request(app)
        .post('/api/v1/auth/logout')
        .expect(204);
    });
  });

  describe('POST /api/v1/send-verification-email', () => {
    let testUser: any;

    beforeEach(async () => {
      testUser = await User.create({
        name: 'Email Test User',
        email: 'emailtest@example.com',
        password: await argon2.hash('password123')
        // emailVerified is null (unverified)
      });
    });

    it('should send verification email for unverified user', async () => {
      const response = await request(app)
        .post('/api/v1/send-verification-email')
        .send({ email: 'emailtest@example.com' })
        .expect(200);

      expect(response.body.message).toBe('Verification email sent');

      // Verify email verification token was created
      const verificationToken = await EmailVerificationToken.findOne({ userId: testUser._id });
      expect(verificationToken).toBeDefined();
    });

    it('should reject for already verified user', async () => {
      // Update user to be verified
      await User.findByIdAndUpdate(testUser._id, { emailVerified: new Date() });

      const response = await request(app)
        .post('/api/v1/send-verification-email')
        .send({ email: 'emailtest@example.com' })
        .expect(409);

      expect(response.body.error).toBe('Email already verified');
    });

    it('should reject for non-existent email', async () => {
      const response = await request(app)
        .post('/api/v1/send-verification-email')
        .send({ email: 'nonexistent@example.com' })
        .expect(401);

      expect(response.body.error).toBe('Email not found');
    });
  });

  describe('Database Connection Test', () => {
    it('should have active MongoDB connection', async () => {
      const user = await User.create({
        name: 'Connection Test',
        email: 'connection@example.com',
        password: await argon2.hash('password123')
      });

      expect(user._id).toBeDefined();
      
      const foundUser = await User.findById(user._id);
      expect(foundUser).toBeDefined();
      expect(foundUser?.name).toBe('Connection Test');
    });
  });
});