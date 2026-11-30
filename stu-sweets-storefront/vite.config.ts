import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // `import CheckIcon from '@/assets/icons/check.svg?react'` → React component.
    // Icons use fill="currentColor", so they take the text color of the parent.
    svgr(),
  ],
  resolve: {
    alias: {
      // `@/` → `src/`, e.g. `@use '@/styles/breakpoints'` or `import x from '@/api/...'`
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
