import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

const projectRoot = path.resolve(__dirname, '..');
const frontendNodeModules = path.resolve(__dirname, 'node_modules');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@testing-library/react': path.resolve(frontendNodeModules, '@testing-library/react'),
      '@testing-library/jest-dom': path.resolve(frontendNodeModules, '@testing-library/jest-dom'),
      'react-router-dom': path.resolve(frontendNodeModules, 'react-router-dom'),
      'react-router': path.resolve(frontendNodeModules, 'react-router'),
      react: path.resolve(frontendNodeModules, 'react'),
      'react-dom': path.resolve(frontendNodeModules, 'react-dom'),
      zustand: path.resolve(frontendNodeModules, 'zustand'),
    },
  },
  server: {
    fs: {
      allow: [projectRoot],
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: [path.resolve(projectRoot, 'tests/unit/**/*.test.{ts,tsx}')],
  },
});
