/**
 * PH_47 DESIGN — Zalo Bot Platform (bot-api.zaloplatforms.com) Shared Helpers
 * Pure standard Fetch / JS — shared cleanly across Cloudflare Worker, Vite Dev Server, and Admin UI.
 * SECURITY: Bot Token is NEVER stored in public settings or client bundle; always supplied server-side.
 */

export const ZALO_BOT_API_BASE = 'https://bot-api.zaloplatforms.com'
export const ZALO_BOT_MAX_TEXT_LEN = 2000

export const ZALO_BOT_VARIABLES = [
  { key: '{{name}}', label: 'Tên khách hàng', sample: 'Nguyễn Minh Quân' },
  { key: '{{phone}}', label: 'Số điện thoại', sample: '0912 345 678' },
  { key: '{{email}}', label: 'Email', sample: 'minhquan@gmail.com' },
  { key: '{{service}}', label: 'Nhu cầu / Hạng mục', sample: 'Thiết kế Biệt thự & Nội thất trọn gói' },
  { key: '{{area}}', label: 'Diện tích', sample: '240m²' },
  { key: '{{budget}}', label: 'Ngân sách', sample: '2.5 tỷ' },
  { key: '{{message}}', label: 'Ghi chú khách hàng', sample: 'Cần tư vấn mặt bằng phong thủy hướng Đông Nam, phong cách Quiet Luxury tông kem gỗ ấm.' },
  { key: '{{source}}', label: 'Nguồn trang đăng ký', sample: '/phong-thuy' },
  { key: '{{time}}', label: 'Thời gian (VN)', sample: '22:45 · 09/12/2026' },
  { key: '{{brand}}', label: 'Tên thương hiệu', sample: 'PH_47 DESIGN' },
  { key: '{{leadId}}', label: 'Mã yêu cầu', sample: 'lead-m9x4k2' },
]

export const ZALO_BOT_PRESETS = [
  {
    id: 'luxury-full',
    name: 'Chuẩn Kiến trúc (Đầy đủ)',
    desc: 'Bố cục rõ ràng, dễ đọc trên điện thoại, đầy đủ thông tin để KTS gọi lại ngay.',
    template: `🏛️ [{{brand}}] YÊU CẦU TƯ VẤN MỚI
──────────────────────
👤 Khách hàng: {{name}}
📞 Điện thoại: {{phone}}
📧 Email: {{email}}
📐 Hạng mục: {{service}}
📏 Diện tích: {{area}}
💰 Ngân sách: {{budget}}
📝 Ghi chú: {{message}}
──────────────────────
🌐 Nguồn: {{source}}
🕒 Lúc: {{time}}`,
  },
  {
    id: 'compact-sales',
    name: 'Gọn nhẹ (Tập trung SĐT)',
    desc: 'Tin nhắn súc tích chỉ 5–6 dòng, phù hợp nhóm sales phản hồi siêu tốc.',
    template: `🔔 KHÁCH MỚI ĐĂNG KÝ — {{brand}}
• Tên: {{name}}
• SĐT: {{phone}}
• Nhu cầu: {{service}} ({{area}})
• Nội dung: {{message}}
• Nguồn: {{source}} | {{time}}`,
  },
  {
    id: 'detailed-audit',
    name: 'Chi tiết Quản trị (Kèm Mã Lead)',
    desc: 'Đầy đủ mã yêu cầu, thời gian và nguồn trang phục vụ theo dõi CRM.',
    template: `📌 THÔNG BÁO LEAD MỚI #{{leadId}}
Thương hiệu: {{brand}}
Khách hàng: {{name}}
Số điện thoại: {{phone}}
Email: {{email}}
Dịch vụ quan tâm: {{service}}
Diện tích dự kiến: {{area}}
Ngân sách dự kiến: {{budget}}
Lời nhắn chi tiết:
{{message}}

Trang đăng ký: {{source}}
Thời điểm: {{time}}`,
  },
]

export const DEFAULT_ZALO_BOT_CONFIG = {
  enabled: false,
  botDisplayName: 'Bot PH47 noti',
  inviteLink: 'https://bot.zaloplatforms.com/groups/invite/bot.xYmlKBDY',
  creatorUrl: 'https://zalo.me/s/botcreator/',
  notifyOnModal: true,
  notifyOnContactPage: true,
  omitEmptyLines: true,
  includeFullUrl: true,
  recipientsManaged: true,
  recipients: [],
  template: ZALO_BOT_PRESETS[0].template,
}

export function normalizeZaloRecipients(raw) {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object'
      ? Object.values(raw)
      : []
  const seen = new Set()
  const out = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const chatId = String(item.chatId || item.chat_id || '').trim()
    if (!chatId || seen.has(chatId)) continue
    seen.add(chatId)
    out.push({
      id: String(item.id || `zr-${chatId.slice(-8)}`),
      chatId,
      name: String(item.name || '').trim() || 'Người nhận Zalo',
      chatType: item.chatType === 'GROUP' ? 'GROUP' : 'PRIVATE',
      enabled: item.enabled !== false,
    })
  }
  return out
}

export function normalizeZaloBotConfig(raw) {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_ZALO_BOT_CONFIG,
      recipients: [],
    }
  }
  const merged = {
    ...DEFAULT_ZALO_BOT_CONFIG,
    ...raw,
  }
  merged.enabled = Boolean(raw.enabled)
  merged.notifyOnModal = raw.notifyOnModal !== false
  merged.notifyOnContactPage = raw.notifyOnContactPage !== false
  merged.omitEmptyLines = raw.omitEmptyLines !== false
  merged.includeFullUrl = raw.includeFullUrl !== false
  merged.recipientsManaged = true
  merged.recipients = normalizeZaloRecipients(raw.recipients)
  merged.template = String(raw.template || '').trim() || DEFAULT_ZALO_BOT_CONFIG.template
  return merged
}

export function sanitizePublicSettings(settings = {}) {
  if (!settings || typeof settings !== 'object') return settings
  const clone = { ...settings }
  delete clone.zaloBot
  return clone
}

export function formatVietnamTime(ts = Date.now()) {
  const d = new Date(Number(ts) || Date.now())
  // Convert to UTC+7 deterministically regardless of runtime timezone
  const vn = new Date(d.getTime() + 7 * 60 * 60 * 1000)
  const pad = (n) => String(n).padStart(2, '0')
  const hh = pad(vn.getUTCHours())
  const mm = pad(vn.getUTCMinutes())
  const dd = pad(vn.getUTCDate())
  const mo = pad(vn.getUTCMonth() + 1)
  const yyyy = vn.getUTCFullYear()
  return `${hh}:${mm} · ${dd}/${mo}/${yyyy}`
}

export function buildSampleLead(brandName = 'PH_47 DESIGN') {
  return {
    id: 'lead-demo01',
    name: 'Nguyễn Minh Quân',
    phone: '0912 345 678',
    email: 'minhquan@gmail.com',
    service: `Thiết kế Biệt thự & Nội thất trọn gói — ${brandName}`,
    area: '240m²',
    budget: '',
    message: 'Muốn tư vấn bố trí công năng hợp phong thủy hướng Đông Nam, phong cách Quiet Luxury tông xám – kem – gỗ ấm.',
    sourceUrl: '/phong-thuy',
    sourceType: 'modal',
    createdAt: Date.now(),
  }
}

export function renderZaloLeadMessage(configInput, lead = {}, settings = {}, origin = '') {
  const cfg = normalizeZaloBotConfig(configInput)
  const rawSource = String(lead.sourceUrl || '/').trim() || '/'
  const cleanOrigin = String(origin || settings?.siteOrigin || '').trim().replace(/\/+$/, '')
  const sourceValue =
    cfg.includeFullUrl && cleanOrigin && rawSource.startsWith('/')
      ? `${cleanOrigin}${rawSource}`
      : rawSource

  const values = {
    brand: String(settings?.brandName || 'PH_47 DESIGN').trim(),
    name: String(lead.name || '').trim(),
    phone: String(lead.phone || '').trim(),
    email: String(lead.email || '').trim(),
    service: String(lead.service || '').trim(),
    area: String(lead.area || '').trim(),
    budget: String(lead.budget || '').trim(),
    message: String(lead.message || '').trim(),
    source: sourceValue,
    time: formatVietnamTime(lead.createdAt || Date.now()),
    leadId: String(lead.id || '').trim(),
  }

  const lines = String(cfg.template || DEFAULT_ZALO_BOT_CONFIG.template).split(/\r?\n/)
  const outLines = []

  for (const line of lines) {
    const tokens = line.match(/\{\{[a-zA-Z0-9_]+\}\}/g) || []
    if (tokens.length > 0 && cfg.omitEmptyLines) {
      const hasAnyValue = tokens.some((tok) => {
        const key = tok.slice(2, -2)
        return Boolean(values[key])
      })
      if (!hasAnyValue) continue
    }

    let rendered = line.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_, key) => {
      if (Object.prototype.hasOwnProperty.call(values, key)) {
        return values[key] || ''
      }
      return ''
    })

    // Tidy empty parentheses like "Thiết kế ()" when optional inline field is empty
    rendered = rendered.replace(/\s*\(\s*\)/g, '').replace(/[ \t]+$/g, '')
    outLines.push(rendered)
  }

  let text = outLines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
  if (!text) {
    text = `[${values.brand}] Yêu cầu tư vấn mới: ${values.name} - ${values.phone}`
  }
  if (text.length > ZALO_BOT_MAX_TEXT_LEN) {
    text = `${text.slice(0, ZALO_BOT_MAX_TEXT_LEN - 3)}...`
  }
  return text
}

export async function zaloBotApiCall(botToken, method, payload = {}, timeoutMs = 8000) {
  const cleanToken = String(botToken || '').trim()
  if (!cleanToken) {
    return { ok: false, error_code: 401, description: 'ZALO_BOT_TOKEN chưa được cấu hình trên server.' }
  }
  const url = `${ZALO_BOT_API_BASE}/bot${cleanToken}/${method}`
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {}),
      signal: controller?.signal,
    })
    const data = await resp.json().catch(() => null)
    if (!data) {
      return {
        ok: false,
        error_code: resp.status || 502,
        description: `Phản hồi không hợp lệ từ Zalo Bot API (HTTP ${resp.status}).`,
      }
    }
    return data
  } catch (err) {
    const isAbort = err?.name === 'AbortError'
    return {
      ok: false,
      error_code: isAbort ? 408 : 502,
      description: isAbort ? 'Quá thời gian chờ phản hồi từ Zalo Bot API.' : err?.message || 'Lỗi kết nối Zalo Bot API.',
    }
  } finally {
    if (timer) clearTimeout(timer)
  }
}

export async function scanZaloRecentChats(botToken, maxReads = 5) {
  const chatsMap = new Map()
  let lastError = null

  for (let i = 0; i < maxReads; i += 1) {
    const timeoutSec = i === 0 ? 2 : 1
    const res = await zaloBotApiCall(botToken, 'getUpdates', { timeout: timeoutSec }, (timeoutSec + 4) * 1000)
    if (!res?.ok) {
      // 408 Request timeout means no more unread messages waiting in queue
      if (Number(res?.error_code) === 408) break
      lastError = res
      break
    }

    const items = Array.isArray(res.result) ? res.result : res.result ? [res.result] : []
    if (!items.length) break

    for (const ev of items) {
      const msg = ev?.message || ev
      const chatId = String(msg?.chat?.id || msg?.from?.id || '').trim()
      if (!chatId) continue
      const chatType =
        String(msg?.chat?.chat_type || '').toUpperCase() === 'GROUP' ? 'GROUP' : 'PRIVATE'
      const senderName = String(msg?.from?.display_name || '').trim()
      const chatTitle = String(msg?.chat?.title || msg?.chat?.display_name || '').trim()
      const displayName =
        chatType === 'GROUP'
          ? chatTitle || (senderName ? `Nhóm Zalo (nhắn bởi ${senderName})` : 'Nhóm Zalo')
          : senderName || chatTitle || 'Người dùng Zalo'

      chatsMap.set(chatId, {
        chatId,
        name: displayName,
        senderName,
        chatType,
        lastText: String(msg?.text || ev?.event_name || '').slice(0, 120),
        date: Number(msg?.date) || Date.now(),
      })
    }
  }

  return {
    ok: !lastError || chatsMap.size > 0,
    error: lastError && chatsMap.size === 0 ? lastError.description || 'Không thể quét tin nhắn Zalo.' : '',
    errorCode: lastError?.error_code || 0,
    chats: Array.from(chatsMap.values()).sort((a, b) => (b.date || 0) - (a.date || 0)),
  }
}

export async function sendZaloMessageToRecipients(botToken, recipients, text) {
  const active = normalizeZaloRecipients(recipients).filter((r) => r.enabled !== false && r.chatId)
  if (!active.length) {
    return {
      ok: false,
      sentCount: 0,
      failedCount: 0,
      error: 'Chưa có người nhận / nhóm Zalo nào đang bật.',
      results: [],
    }
  }

  const safeText = String(text || '').trim().slice(0, ZALO_BOT_MAX_TEXT_LEN)
  if (!safeText) {
    return {
      ok: false,
      sentCount: 0,
      failedCount: active.length,
      error: 'Nội dung tin nhắn đang trống.',
      results: [],
    }
  }

  const settled = await Promise.all(
    active.map(async (rcp) => {
      const res = await zaloBotApiCall(
        botToken,
        'sendMessage',
        { chat_id: rcp.chatId, text: safeText },
        9000,
      )
      return {
        chatId: rcp.chatId,
        name: rcp.name,
        chatType: rcp.chatType,
        ok: Boolean(res?.ok),
        messageId: res?.result?.message_id || '',
        error: res?.ok ? '' : res?.description || `Mã lỗi ${res?.error_code || 'unknown'}`,
      }
    }),
  )

  const sentCount = settled.filter((x) => x.ok).length
  const failedCount = settled.length - sentCount

  return {
    ok: sentCount > 0,
    sentCount,
    failedCount,
    results: settled,
  }
}
