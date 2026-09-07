import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'istanbul',
      reporter: ['text', 'json-summary', 'html', 'lcov'],
      reportsDirectory: './logs/coverage',
      exclude: ['src/test/**', '**/*.d.ts', 'src/components/ui/**', 'src/hooks/**', 'src/main.tsx'],
      thresholds: {
        lines: 73,
        statements: 72,
        functions: 69,
        branches: 55,
      },
    },
  },
});
