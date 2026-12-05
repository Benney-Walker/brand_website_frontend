/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setupTests.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
})
