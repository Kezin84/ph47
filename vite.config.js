import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { FIREBASE_RTDB_URL, mergeSiteSettings } from './shared/siteDefaults.js'
import {
  signCloudinaryParams,
  buildOptimizedCloudinaryUrl,
  extractCloudinaryPublicId,
  verifyFirebaseAdminToken,
} from './shared/cloudinarySign.js'
import {
  normalizeZaloBotConfig,
  renderZaloLeadMessage,
  buildSampleLead,
  zaloBotApiCall,
  scanZaloRecentChats,
  sendZaloMessageToRecipients,
} from './shared/zaloBot.js'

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

            const preserveFormat = Boolean(body?.preserveFormat)
            return sendJson(res, 200, {
              url: preserveFormat ? data.secure_url : buildOptimizedCloudinaryUrl(data.secure_url),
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

        // 2b. Local dev Zalo Bot APIs (mirrors Cloudflare Worker endpoints)
        if (req.url === '/api/zalo-bot/status' && req.method === 'POST') {
          try {
            const adminUser = await verifyFirebaseAdminToken(req.headers.authorization, env.FIREBASE_API_KEY || '')
            if (!adminUser) return sendJson(res, 401, { error: 'Phiên đăng nhập Admin không hợp lệ.' })
            const body = await readJsonBody(req)
            const serverToken = String(env.ZALO_BOT_TOKEN || '').trim()
            const token = serverToken || String(body?.tempToken || '').trim()
            if (!token) {
              return sendJson(res, 200, {
                ok: false,
                configured: false,
                botInfo: null,
                error: 'Thiếu ZALO_BOT_TOKEN trong .env.local',
              })
            }
            const r = await zaloBotApiCall(token, 'getMe', {}, 7000)
            return sendJson(res, 200, {
              ok: Boolean(r?.ok),
              configured: Boolean(serverToken),
              usingTempToken: !serverToken && Boolean(token),
              botInfo: r?.ok ? r.result || null : null,
              error: r?.ok ? '' : r?.description || 'Token Bot Zalo không hợp lệ.',
            })
          } catch (err) {
            return sendJson(res, 500, { error: err?.message || 'Zalo Status Error' })
          }
        }

        if (req.url === '/api/zalo-bot/updates' && req.method === 'POST') {
          try {
            const adminUser = await verifyFirebaseAdminToken(req.headers.authorization, env.FIREBASE_API_KEY || '')
            if (!adminUser) return sendJson(res, 401, { error: 'Phiên đăng nhập Admin không hợp lệ.' })
            const body = await readJsonBody(req)
            const serverToken = String(env.ZALO_BOT_TOKEN || '').trim()
            const token = serverToken || String(body?.tempToken || '').trim()
            if (!token) {
              return sendJson(res, 503, { ok: false, configured: false, chats: [], error: 'Thiếu ZALO_BOT_TOKEN trong .env.local' })
            }
            const scan = await scanZaloRecentChats(token, 5)
            return sendJson(res, 200, { ...scan, configured: Boolean(serverToken) })
          } catch (err) {
            return sendJson(res, 500, { error: err?.message || 'Zalo Updates Error' })
          }
        }

        if (req.url === '/api/zalo-bot/test' && req.method === 'POST') {
          try {
            const adminUser = await verifyFirebaseAdminToken(req.headers.authorization, env.FIREBASE_API_KEY || '')
            if (!adminUser) return sendJson(res, 401, { error: 'Phiên đăng nhập Admin không hợp lệ.' })
            const body = await readJsonBody(req)
            const serverToken = String(env.ZALO_BOT_TOKEN || '').trim()
            const token = serverToken || String(body?.tempToken || '').trim()
            if (!token) {
              return sendJson(res, 503, { ok: false, configured: false, error: 'Thiếu ZALO_BOT_TOKEN trong .env.local' })
            }
            const rawResp = await fetch(`${FIREBASE_RTDB_URL}/settings.json`).catch(() => null)
            const rawSettings = rawResp?.ok ? await rawResp.json().catch(() => null) : null
            const settings = mergeSiteSettings(rawSettings)
            const cfg = normalizeZaloBotConfig(body?.config || settings.zaloBot)
            const targets = body?.chatId
              ? [{ chatId: String(body.chatId).trim(), name: String(body.name || 'Test').trim(), chatType: body.chatType || 'PRIVATE', enabled: true }]
              : cfg.recipients
            const origin = `http://${req.headers.host || 'localhost:5173'}`
            const text =
              String(body?.text || '').trim() ||
              renderZaloLeadMessage(cfg, body?.lead || buildSampleLead(settings.brandName), settings, origin)
            const report = await sendZaloMessageToRecipients(token, targets, text)
            return sendJson(res, 200, { ...report, configured: Boolean(serverToken), previewText: text })
          } catch (err) {
            return sendJson(res, 500, { error: err?.message || 'Zalo Test Error' })
          }
        }

        if (req.url === '/api/zalo-bot/notify-lead' && req.method === 'POST') {
          try {
            const serverToken = String(env.ZALO_BOT_TOKEN || '').trim()
            if (!serverToken) return sendJson(res, 200, { ok: false, skipped: true, reason: 'ZALO_BOT_TOKEN_NOT_CONFIGURED' })
            const body = await readJsonBody(req)
            const lead = body?.lead || body
            if (!lead?.name || !lead?.phone) return sendJson(res, 400, { ok: false, error: 'Invalid lead' })
            const rawResp = await fetch(`${FIREBASE_RTDB_URL}/settings.json`).catch(() => null)
            const rawSettings = rawResp?.ok ? await rawResp.json().catch(() => null) : null
            const settings = mergeSiteSettings(rawSettings)
            const cfg = normalizeZaloBotConfig(settings.zaloBot)
            if (!cfg.enabled) return sendJson(res, 200, { ok: true, skipped: true, reason: 'DISABLED' })
            const sourceType = String(body?.sourceType || lead?.sourceType || 'modal').toLowerCase()
            if (sourceType === 'contact' && cfg.notifyOnContactPage === false) return sendJson(res, 200, { ok: true, skipped: true })
            if (sourceType !== 'contact' && cfg.notifyOnModal === false) return sendJson(res, 200, { ok: true, skipped: true })
            const active = cfg.recipients.filter((r) => r.enabled !== false && r.chatId)
            if (!active.length) return sendJson(res, 200, { ok: true, skipped: true, reason: 'NO_RECIPIENTS' })
            const origin = `http://${req.headers.host || 'localhost:5173'}`
            const text = renderZaloLeadMessage(cfg, lead, settings, origin)
            const report = await sendZaloMessageToRecipients(serverToken, active, text)
            return sendJson(res, 200, { ok: report.ok, sentCount: report.sentCount, failedCount: report.failedCount })
          } catch (err) {
            return sendJson(res, 500, { ok: false, error: err?.message || 'Zalo Notify Error' })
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
            firebase: ['firebase/app', 'firebase/database', 'firebase/auth'],
            vue: ['vue', 'vue-router'],
            three: ['three'],
          },
        },
      },
    },
  }
})
