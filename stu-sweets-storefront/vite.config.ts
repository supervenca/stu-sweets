import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import svgr from 'vite-plugin-svgr'

/**
 * Dev only. The database is shared (Neon), but uploaded photos are files on the disk of the backend
 * that received the upload: a photo added via the deployed admin panel exists only on Render, so the
 * local backend answers 404 for it. Ask the local backend first, then UPLOADS_FALLBACK_TARGET.
 */
function uploadsFallback(primary: string, fallback: string | undefined): Plugin {
  return {
    name: 'uploads-fallback',
    apply: 'serve',
    configureServer(server) {
      if (!fallback) return
      // Registered directly (not returned) → runs before Vite's own /api proxy.
      server.middlewares.use('/api/uploads', async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const path = `/uploads${req.url ?? ''}`
        try {
          for (const origin of [primary, fallback]) {
            const upstream = await fetch(new URL(path, origin), { method: req.method })
            if (upstream.status === 404 && origin !== fallback) continue
            res.statusCode = upstream.status
            for (const header of ['content-type', 'content-length', 'cache-control', 'etag', 'last-modified']) {
              const value = upstream.headers.get(header)
              if (value) res.setHeader(header, value)
            }
            res.end(req.method === 'HEAD' ? undefined : Buffer.from(await upstream.arrayBuffer()))
            return
          }
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' prefix → also read non-VITE_ variables (API_PROXY_TARGET is for this config only,
  // it never reaches the browser bundle).
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.API_PROXY_TARGET || 'http://localhost:4000'

  return {
    plugins: [
      react(),
      // `import CheckIcon from '@/assets/icons/check.svg?react'` → React component.
      // Icons use fill="currentColor", so they take the text color of the parent.
      svgr(),
      uploadsFallback(apiTarget, env.UPLOADS_FALLBACK_TARGET),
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
          target: apiTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
