import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

// Jest sandboxes process.env, so the value label-layer.ts sets never reaches native code.
process.env.FONTCONFIG_FILE = new URL(
  './src/features/tools/dummy-image/assets/fonts.conf',
  import.meta.url
).pathname

/** @type {import('jest').Config} */
const config = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^react$': '<rootDir>/node_modules/react',
    '^react-dom$': '<rootDir>/node_modules/react-dom',
    '^react-dom/(.*)$': '<rootDir>/node_modules/react-dom/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
}

export default createJestConfig(config)
