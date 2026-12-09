import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { FIREBASE_RTDB_URL } from './shared/siteDefaults.js'
import {
  signCloudinaryParams,
  buildOptimizedCloudinaryUrl,
  extractCloudinaryPublicId,
  verifyFirebaseAdminToken,
} from './shared/cloudinarySign.js'

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'))
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

function ph47DevMediaProxy(env) {
  return {
    name: 'ph47-dev-media-proxy',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        // 1. Local dev Cloudinary signed upload
        if (req.url === '/api/upload-image' && req.method === 'POST') {
          try {
            const cloudName = env.CLOUDINARY_CLOUD_NAME || ''
            const apiKey = env.CLOUDINARY_API_KEY || ''
            const apiSecret = env.CLOUDINARY_API_SECRET || ''
            const firebaseApiKey = env.FIREBASE_API_KEY || ''

            if (!cloudName || !apiKey || !apiSecret) {
              return sendJson(res, 503, {
                code: 'CLOUDINARY_NOT_CONFIGURED',
                error: 'Thiếu CLOUDINARY_API_SECRET trong .env.local',
              })
            }

            const adminUser = await verifyFirebaseAdminToken(
              req.headers.authorization,
              firebaseApiKey,
            )
            if (!adminUser) {
              return sendJson(res, 401, { error: 'Phiên đăng nhập Admin không hợp lệ.' })
            }

            const body = await readJsonBody(req)
            const dataUrl = String(body?.dataUrl || '').trim()
            if (!/^data:image\/[a-z0-9.+-]+;base64,/i.test(dataUrl)) {
              return sendJson(res, 400, { error: 'Dữ liệu ảnh không hợp lệ.' })
            }

            const rawFolder = String(body?.folder || 'uploads').replace(/[^a-z0-9/_-]/gi, '') || 'uploads'
            const folder = `ph47/${rawFolder}`
            const timestamp = String(Math.floor(Date.now() / 1000))
            const signature = await signCloudinaryParams({ folder, timestamp }, apiSecret)

            const form = new FormData()
            form.append('file', dataUrl)
            form.append('api_key', apiKey)
            form.append('timestamp', timestamp)
            form.append('folder', folder)
            form.append('signature', signature)

            const resp = await fetch(
              `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
              { method: 'POST', body: form },
            )
            const data = await resp.json().catch(() => ({}))
            if (!resp.ok || !data.secure_url) {
              return sendJson(res, resp.status || 502, {
                error: data?.error?.message || 'Cloudinary upload failed',
              })
            }

            return sendJson(res, 200, {
              url: buildOptimizedCloudinaryUrl(data.secure_url),
              rawUrl: data.secure_url,
              publicId: data.public_id,
              width: data.width,
              height: data.height,
              sizeBytes: data.bytes,
              format: data.format,
            })
          } catch (err) {
            return sendJson(res, 500, { error: err?.message || 'Upload Error' })
          }
        }

        // 1b. Local dev Cloudinary signature generator (for direct browser video upload with progress)
        if (req.url === '/api/sign-upload' && req.method === 'POST') {
          try {
            const cloudName = env.CLOUDINARY_CLOUD_NAME || ''
            const apiKey = env.CLOUDINARY_API_KEY || ''
            const apiSecret = env.CLOUDINARY_API_SECRET || ''
            const firebaseApiKey = env.FIREBASE_API_KEY || ''

            if (!cloudName || !apiKey || !apiSecret) {
              return sendJson(res, 503, {
                code: 'CLOUDINARY_NOT_CONFIGURED',
                error: 'Thiếu CLOUDINARY_API_SECRET trong .env.local',
              })
            }

            const adminUser = await verifyFirebaseAdminToken(
              req.headers.authorization,
              firebaseApiKey,
            )
            if (!adminUser) return sendJson(res, 401, { error: 'Phiên đăng nhập Admin không hợp lệ.' })

            const body = await readJsonBody(req)
            const rawFolder = String(body?.folder || 'videos').replace(/[^a-z0-9/_-]/gi, '') || 'videos'
            const folder = `ph47/${rawFolder}`
            const timestamp = String(Math.floor(Date.now() / 1000))
            const signature = await signCloudinaryParams({ folder, timestamp }, apiSecret)
            return sendJson(res, 200, { cloudName, apiKey, folder, timestamp, signature })
          } catch (err) {
            return sendJson(res, 500, { error: err?.message || 'Sign Error' })
          }
        }

        // 2. Local dev Cloudinary signed delete
        if (req.url === '/api/delete-image' && req.method === 'POST') {
          try {
            const cloudName = env.CLOUDINARY_CLOUD_NAME || ''
            const apiKey = env.CLOUDINARY_API_KEY || ''
            const apiSecret = env.CLOUDINARY_API_SECRET || ''
            const firebaseApiKey = env.FIREBASE_API_KEY || ''
            if (!cloudName || !apiKey || !apiSecret) return sendJson(res, 200, { ok: false })

            const adminUser = await verifyFirebaseAdminToken(
              req.headers.authorization,
              firebaseApiKey,
            )
            if (!adminUser) return sendJson(res, 401, { error: 'Unauthorized' })

            const body = await readJsonBody(req)
            const resourceType = body?.resourceType === 'video' ? 'video' : 'image'
            const publicId = String(body?.publicId || extractCloudinaryPublicId(body?.url || '')).trim()
            if (!publicId) return sendJson(res, 200, { ok: true })

            const timestamp = String(Math.floor(Date.now() / 1000))
            const signature = await signCloudinaryParams({ public_id: publicId, timestamp }, apiSecret)

            const form = new FormData()
            form.append('public_id', publicId)
            form.append('api_key', apiKey)
            form.append('timestamp', timestamp)
            form.append('signature', signature)

            const resp = await fetch(
              `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/destroy`,
              { method: 'POST', body: form },
            )
            const data = await resp.json().catch(() => ({}))
            return sendJson(res, 200, { ok: resp.ok, result: data?.result || 'done' })
          } catch (err) {
            return sendJson(res, 500, { error: err?.message || 'Delete Error' })
          }
        }

        // 3. Backwards-compatible legacy /media/:id.webp RTDB proxy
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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [vue(), ph47DevMediaProxy(env)],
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
  }
})
