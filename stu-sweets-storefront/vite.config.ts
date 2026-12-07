import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import svgr from 'vite-plugin-svgr'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' prefix → also read non-VITE_ variables (API_PROXY_TARGET is for this config only,
  // it never reaches the browser bundle).
  const env = loadEnv(mode, process.cwd(), '')

  return {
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
    server: {
      // Dev only: the app calls /api/... on its own origin and Vite forwards it to the
      // backend → no CORS setup needed for localhost (works with a local backend or the
      // demo one on Render). Production builds call VITE_API_URL directly instead.
      proxy: {
        '/api': {
          target: env.API_PROXY_TARGET || 'http://localhost:4000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
