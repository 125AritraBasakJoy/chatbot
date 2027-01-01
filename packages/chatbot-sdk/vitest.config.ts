import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'json-summary'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.d.ts',
        'src/index.ts',
        'src/services/chat/types.ts',
        'src/__tests__/**',
      ],
      thresholds: {
        lines: 100,
        functions: 99,
        branches: 90,
        statements: 99,
      },
    },
  },
})
