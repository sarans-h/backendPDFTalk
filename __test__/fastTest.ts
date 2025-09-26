import mongoose from 'mongoose';
import { User, RefreshToken } from '../src/models';
import * as argon2 from 'argon2';

// Fast test script for MongoDB connectivity verification
async function runFastTest(): Promise<void> {
  console.log('🚀 Starting MongoDB Fast Test...\n');

  try {
    // Load environment from .env file
    require('dotenv').config();
    
    // Connect to MongoDB
    const mongoUrl = process.env['MONGODB_URL'];
    if (!mongoUrl) {
      throw new Error('MONGODB_URL environment variable is required. Please set it in your .env file.');
    }
    await mongoose.connect(mongoUrl);
    console.log('✅ MongoDB connected successfully');

    // Test 1: Create User
    console.log('\n📝 Test 1: Creating user...');
    const testUser = await User.create({
      name: 'Fast Test User',
      email: 'fasttest@example.com',
      password: await argon2.hash('password123')
    });
    console.log(`✅ User created with ID: ${testUser._id}`);

    // Test 2: Find User
    console.log('\n🔍 Test 2: Finding user...');
    const foundUser = await User.findOne({ email: 'fasttest@example.com' });
    if (foundUser) {
      console.log(`✅ User found: ${foundUser.name} (${foundUser.email})`);
    } else {
      throw new Error('User not found');
    }

    // Test 3: Password verification
    console.log('\n🔐 Test 3: Password verification...');
    const isPasswordValid = await argon2.verify(foundUser.password, 'password123');
    if (isPasswordValid) {
      console.log('✅ Password verification successful');
    } else {
      throw new Error('Password verification failed');
    }

    // Test 4: Create RefreshToken
    console.log('\n🎫 Test 4: Creating refresh token...');
    const refreshToken = await RefreshToken.create({
      token: 'fast_test_refresh_token_123',
      userId: foundUser._id
    });
    console.log(`✅ Refresh token created: ${refreshToken.token}`);

    // Test 5: Update User
    console.log('\n📝 Test 5: Updating user...');
    const updateResult = await User.findByIdAndUpdate(
      foundUser._id,
      { emailVerified: new Date() },
      { new: true }
    );
    if (updateResult?.emailVerified) {
      console.log('✅ User email verification updated');
    } else {
      throw new Error('User update failed');
    }

    // Test 6: Delete operations
    console.log('\n🗑️ Test 6: Cleanup operations...');
    await RefreshToken.deleteMany({ userId: foundUser._id });
    await User.findByIdAndDelete(foundUser._id);
    console.log('✅ Cleanup completed');

    console.log('\n🎉 All tests passed! MongoDB is working correctly.');
    console.log('\n📊 Test Summary:');
    console.log('   ✅ Database connection');
    console.log('   ✅ User model (create, find, update, delete)');
    console.log('   ✅ Password hashing and verification');
    console.log('   ✅ RefreshToken model operations');
    console.log('   ✅ MongoDB queries and relationships');

  } catch (error) {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 MongoDB connection closed');
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  runFastTest()
    .then(() => {
      console.log('\n✨ Fast test completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Fast test failed:', error);
      process.exit(1);
    });
}

export default runFastTest;