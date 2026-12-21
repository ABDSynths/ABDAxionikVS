import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'WebUI', 'src'),
      '@abdsynths/bank-manager-workspace': path.resolve(__dirname, '..', 'ABDBankManager', 'packages', 'workspace', 'src', 'index.js'),
    },
  },
});
