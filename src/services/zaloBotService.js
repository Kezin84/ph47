import { auth } from '../firebase.js'

async function postZaloAdminApi(endpoint, payload = {}) {
  const user = auth.currentUser
  if (!user) throw new Error('Vui lòng đăng nhập Admin để thao tác với Bot Zalo.')
  const idToken = await user.getIdToken()

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload || {}),
  })

  const data = await resp.json().catch(() => ({}))
  if (!resp.ok && !data?.error) {
    throw new Error(`Lỗi máy chủ (${resp.status})`)
  }
  return { status: resp.status, ...data }
}

export function checkZaloBotStatus(tempToken = '') {
  return postZaloAdminApi('/api/zalo-bot/status', tempToken ? { tempToken } : {})
}

export function scanZaloBotUpdates(tempToken = '') {
  return postZaloAdminApi('/api/zalo-bot/updates', tempToken ? { tempToken } : {})
}

export function sendZaloBotTest({ config, chatId = '', name = '', chatType = 'PRIVATE', lead = null, text = '', tempToken = '' } = {}) {
  return postZaloAdminApi('/api/zalo-bot/test', {
    config,
    chatId,
    name,
    chatType,
    lead,
    text,
    ...(tempToken ? { tempToken } : {}),
  })
}
