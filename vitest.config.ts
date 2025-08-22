import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true, // 支持全局 describe/it/expect
    environment: 'happy-dom', // 模拟浏览器环境
    include: ['tests/**/*.test.ts'],
    coverage: {
      reporter: ['text', 'lcov']
    }
  }
});
