/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  clearMocks: true,
  collectCoverage: false,
  coverageDirectory: 'coverage',
  coverageReporters: ['json', 'html', 'text'],
  modulePathIgnorePatterns: [
    './dist',
    './coverage',
    './logs',
    './assets',
    './node_modules'
  ],
  setupFilesAfterEnv: ['<rootDir>/__test__/setup/testSetup.ts'],
  testMatch: [
    '**/__test__/**/*.test.ts',
    '**/__test__/**/*.spec.ts'
  ],
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: './tsconfig.test.json'
    }]
  },
  testTimeout: 30000,
  verbose: true
};