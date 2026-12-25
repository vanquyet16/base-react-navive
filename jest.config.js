module.exports = {
  preset: 'react-native',
  setupFiles: ['react-native-gesture-handler/jestSetup'],
  setupFilesAfterEnv: ['./jest.setup.js'],
  testMatch: ['<rootDir>/__tests__/**/*.test.{ts,tsx}'],
  // Các thư viện này phát hành code chưa biên dịch nên Jest phải tự biên dịch
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native|@react-native-community|@react-navigation|@shopify/flash-list|react-native-.*)/)',
  ],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/index.ts', '!src/**/types.ts'],
  coverageReporters: ['text', 'json-summary'],
  // Phần lõi mà hỏng thì cả app hỏng, nên bắt buộc có test
  coverageThreshold: {
    global: { statements: 80, branches: 80, functions: 80, lines: 80 },
    './src/shared/api/': { statements: 80, branches: 80, functions: 80, lines: 80 },
    './src/shared/theme/': { statements: 80, branches: 80, functions: 80, lines: 80 },
    './src/features/auth/': { statements: 80, branches: 80, functions: 80, lines: 80 },
  },
};
