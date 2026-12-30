module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/tests/**/*.spec.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/__dist/'],
  modulePathIgnorePatterns: ['<rootDir>/dist/', '<rootDir>/__dist/'],
  clearMocks: true,
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/packages/$1',
    '^@packages$': '<rootDir>/packages/index.ts',
    '^monaco-editor$': '<rootDir>/tests/mocks/monaco-editor.ts',
    '\\.(css|scss|sass|svg|png|jpe?g|woff2?|ttf)$': '<rootDir>/tests/mocks/style-mock.ts',
  },
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.test.json' }],
  },
  collectCoverageFrom: [
    'packages/**/*.ts',
    '!packages/**/type.ts',
    '!packages/**/*.d.ts',
  ],
}
