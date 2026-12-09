import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { FIREBASE_RTDB_URL } from './shared/siteDefaults.js'

function ph47DevMediaProxy() {
  return {
    name: 'ph47-dev-media-proxy',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const match = req.url?.match(/^\/media\/([a-zA-Z0-9_-]+)\.(?:webp|png|jpe?g)(?:\?.*)?$/)
        if (!match) return next()
        try {
          const mediaId = match[1]
          const resp = await fetch(`${FIREBASE_RTDB_URL}/media/${encodeURIComponent(mediaId)}.json`)
          if (!resp.ok) {
            res.statusCode = 404
            res.end('Not Found')
            return
          }
          const data = await resp.json()
          if (!data || !data.base64) {
            res.statusCode = 404
            res.end('Media Not Found')
            return
          }
          const rawB64 = String(data.base64).replace(/^data:[^;]+;base64,/, '')
          const buf = Buffer.from(rawB64, 'base64')
          res.setHeader('Content-Type', data.mime || 'image/webp')
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
          res.end(buf)
        } catch {
          res.statusCode = 500
          res.end('Media Proxy Error')
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [vue(), ph47DevMediaProxy()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          firebase: ['firebase/app', 'firebase/database', 'firebase/auth', 'firebase/analytics'],
          vue: ['vue', 'vue-router'],
          three: ['three'],
        },
      },
    },
  },
})
