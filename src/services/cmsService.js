import { reactive } from 'vue'
import {
  DEFAULT_SITE_SETTINGS,
  FIREBASE_RTDB_URL,
  mergeSiteSettings,
  normalizeBlogAuthors,
  normalizeBlogSidebarConfig,
} from '../../shared/siteDefaults.js'
import { trackEvent } from '../utils/tracking.js'
import {
  SEED_PROJECT_CATEGORIES,
  SEED_PRODUCT_CATEGORIES,
  SEED_PROJECTS,
  SEED_PRODUCTS,
  SEED_BLOG_CATEGORIES,
  SEED_BLOG_POSTS,
  buildSeedDatabasePayload,
} from '../../shared/seedData.js'

const CACHE_KEY = 'ph47_cms_cache_v1'

function mapToArray(val) {
  if (!val) return []
  if (Array.isArray(val)) return val.filter(Boolean)
  return Object.entries(val).map(([key, item]) => ({
    ...item,
    _key: key,
  }))
}

async function getAdminFirebaseDb() {
  const [{ db }, rtdb] = await Promise.all([import('../firebase.js'), import('firebase/database')])
  return { db, ...rtdb }
}

const state = reactive({
  loaded: false,
  loading: false,
  usingSeedFallback: false,
  settings: { ...DEFAULT_SITE_SETTINGS },
  projectCategories: [...SEED_PROJECT_CATEGORIES],
  productCategories: [...SEED_PRODUCT_CATEGORIES],
  projects: [...SEED_PROJECTS],
  products: [...SEED_PRODUCTS],
  blogCategories: [...SEED_BLOG_CATEGORIES],
  blogPosts: [...SEED_BLOG_POSTS],
  leads: [],
  imagePresets: [],
  imagePresetsLoading: false,
  imagePresetsError: '',
  consultationModal: {
    open: false,
    subject: '',
    sourceUrl: '',
  },
})

let previewSettingsLocked = false

export function applyPreviewSettings(draftSettings) {
  if (!draftSettings || typeof draftSettings !== 'object') return
  previewSettingsLocked = true
  state.settings = mergeSiteSettings(draftSettings)
  state.loaded = true
}

function applySnapshot({
  settingsVal,
  projCatsVal,
  projsVal,
  prodCatsVal,
  prodsVal,
  blogCatsVal,
  blogPostsVal,
  hasAnyRemote,
}) {
  if (typeof hasAnyRemote === 'boolean') {
    state.usingSeedFallback = !hasAnyRemote
  }

  if (!previewSettingsLocked) {
    state.settings = mergeSiteSettings(settingsVal)
  }

  const projCats = mapToArray(projCatsVal)
  state.projectCategories = (projCats.length ? projCats : SEED_PROJECT_CATEGORIES).sort(
    (a, b) => (a.order || 99) - (b.order || 99),
  )

  const projs = mapToArray(projsVal)
  state.projects = (projs.length ? projs : SEED_PROJECTS).sort(
    (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999) || (b.createdAt || 0) - (a.createdAt || 0),
  )

  const prodCats = mapToArray(prodCatsVal)
  state.productCategories = (prodCats.length ? prodCats : SEED_PRODUCT_CATEGORIES).sort(
    (a, b) => (a.order || 99) - (b.order || 99),
  )

  const prods = mapToArray(prodsVal)
  state.products = (prods.length ? prods : SEED_PRODUCTS).sort(
    (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999) || (b.createdAt || 0) - (a.createdAt || 0),
  )

  const blogCats = mapToArray(blogCatsVal)
  state.blogCategories = (blogCats.length ? blogCats : SEED_BLOG_CATEGORIES).sort(
    (a, b) => (a.Order ?? 99) - (b.Order ?? 99),
  )

  const blogPosts = mapToArray(blogPostsVal)
  state.blogPosts = (blogPosts.length ? blogPosts : SEED_BLOG_POSTS).sort((a, b) => {
    if (Boolean(b.Pinned) !== Boolean(a.Pinned)) return b.Pinned ? 1 : -1
    return (a.Sort_order ?? 999) - (b.Sort_order ?? 999) || (b.Published_at || 0) - (a.Published_at || 0)
  })
}

/**
 * Synchronously hydrates state on Frame 0 from Edge SSR payload (`window.__PH47_DATA__`)
 * or browser localStorage cache — guarantees 0ms instant first paint with live Admin data!
 */
export function hydrateInitialCmsSync() {
  if (typeof window === 'undefined') return

  if (window.__PH47_DATA__) {
    const d = window.__PH47_DATA__
    applySnapshot({
      settingsVal: d.settings,
      projCatsVal: d.projectCategories,
      projsVal: d.projects,
      prodCatsVal: d.productCategories,
      prodsVal: d.products,
      blogCatsVal: d.blogCategories,
      blogPostsVal: d.blogPosts,
      hasAnyRemote: d.hasAnyRemote,
    })
    state.loaded = true
    return
  }

  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) {
      const cached = JSON.parse(raw)
      if (cached && typeof cached === 'object') {
        applySnapshot(cached)
      }
    }
  } catch {
    // ignore storage read errors
  }
}

async function fetchRtdbPublic(path) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5000)
  try {
    const resp = await fetch(`${FIREBASE_RTDB_URL}/${path}.json`, { signal: controller.signal })
    if (!resp.ok) return null
    return await resp.json()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

let loadPromise = null

export async function loadCmsData(force = false) {
  if (state.loaded && !force) return state
  if (loadPromise && !force) return loadPromise

  state.loading = true
  loadPromise = (async () => {
    try {
      const paths = [
        'settings',
        'project_categories',
        'projects',
        'product_categories',
        'products',
        'blog_categories',
        'blog_posts',
      ]
      const snaps = await Promise.all(paths.map((p) => fetchRtdbPublic(p)))

      const [
        settingsVal,
        projCatsVal,
        projsVal,
        prodCatsVal,
        prodsVal,
        blogCatsVal,
        blogPostsVal,
      ] = snaps

      const hasAnyRemote = snaps.some((v) => v !== null)
      const snapshot = {
        settingsVal,
        projCatsVal,
        projsVal,
        prodCatsVal,
        prodsVal,
        blogCatsVal,
        blogPostsVal,
        hasAnyRemote,
      }
      applySnapshot(snapshot)

      if (typeof window !== 'undefined' && hasAnyRemote) {
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot))
        } catch {
          // ignore quota errors
        }
      }
    } catch {
      state.usingSeedFallback = true
    } finally {
      state.loaded = true
      state.loading = false
      loadPromise = null
    }
    return state
  })()

  return loadPromise
}

export function useSiteStore() {
  return state
}

// On-demand single-record hydration when a visitor opens a detail view from a slim list card
const inflightDetailFetches = new Map()

async function hydrateSingleEntity({ collectionKey, rtdbNode, idField, slugField, seedList, item }) {
  if (!item || !item._slim) return item
  const entityId = item._key || item[idField]
  const slug = item[slugField]
  const cacheKey = `${rtdbNode}:${entityId || slug}`
  if (inflightDetailFetches.has(cacheKey)) return inflightDetailFetches.get(cacheKey)

  const job = (async () => {
    try {
      let full = null
      if (entityId && !state.usingSeedFallback) {
        full = await fetchRtdbPublic(`${rtdbNode}/${encodeURIComponent(entityId)}`)
      }
      if (!full || typeof full !== 'object') {
        full =
          seedList.find(
            (x) => (entityId && x[idField] === entityId) || (slug && x[slugField] === slug),
          ) || null
      }
      if (full && typeof full === 'object') {
        const merged = { ...item, ...full, _slim: false }
        const list = state[collectionKey]
        const idx = list.findIndex(
          (x) => (entityId && (x._key === entityId || x[idField] === entityId)) || (slug && x[slugField] === slug),
        )
        if (idx >= 0) {
          list.splice(idx, 1, merged)
        }
        return merged
      }
      return item
    } finally {
      inflightDetailFetches.delete(cacheKey)
    }
  })()

  inflightDetailFetches.set(cacheKey, job)
  return job
}

export function ensureProjectFull(item) {
  return hydrateSingleEntity({
    collectionKey: 'projects',
    rtdbNode: 'projects',
    idField: 'id',
    slugField: 'slug',
    seedList: SEED_PROJECTS,
    item,
  })
}

export function ensureProductFull(item) {
  return hydrateSingleEntity({
    collectionKey: 'products',
    rtdbNode: 'products',
    idField: 'id',
    slugField: 'slug',
    seedList: SEED_PRODUCTS,
    item,
  })
}

export function ensureBlogPostFull(item) {
  return hydrateSingleEntity({
    collectionKey: 'blogPosts',
    rtdbNode: 'blog_posts',
    idField: 'ID',
    slugField: 'Slug',
    seedList: SEED_BLOG_POSTS,
    item,
  })
}

export function openConsultation(subject = '', sourceUrl = '') {
  state.consultationModal.subject = subject
  state.consultationModal.sourceUrl =
    sourceUrl || (typeof window !== 'undefined' ? window.location.pathname : '/')
  state.consultationModal.open = true
}

export function closeConsultation() {
  state.consultationModal.open = false
}

// Public Lead submission via zero-SDK Firebase RTDB REST API + non-blocking Zalo Bot relay
export async function submitLead(form) {
  const id = `lead-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  const allowedSources = ['contact', 'modal', 'inline_home', 'inline_project', 'estimator', 'fengshui']
  const sourceType = allowedSources.includes(form.sourceType) ? form.sourceType : 'modal'
  const payload = {
    id,
    name: String(form.name || '').trim(),
    phone: String(form.phone || '').trim(),
    email: String(form.email || '').trim(),
    service: String(form.service || '').trim(),
    area: String(form.area || '').trim(),
    budget: String(form.budget || '').trim(),
    message: String(form.message || '').trim(),
    sourceUrl: String(form.sourceUrl || '').trim(),
    sourceType,
    status: 'new',
    createdAt: Date.now(),
  }
  const resp = await fetch(`${FIREBASE_RTDB_URL}/leads/${encodeURIComponent(id)}.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!resp.ok) throw new Error('Lead submit failed')

  // Track unified GA4 + Meta Pixel conversion event
  trackEvent('generate_lead', {
    source_type: sourceType,
    service: payload.service || 'Consultation',
    area: payload.area || '',
    budget: payload.budget || '',
  })

  // Fire-and-forget Zalo Bot notification via Worker API (never blocks customer confirmation)
  fetch('/api/zalo-bot/notify-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lead: payload, sourceType }),
    keepalive: true,
  }).catch(() => {})

  return payload
}

// ---------- ADMIN-ONLY OPERATIONS (Lazy-load Firebase SDK only on /admin) ----------
export async function seedInitialDatabase() {
  const { db, ref: dbRef, update } = await getAdminFirebaseDb()
  const payload = buildSeedDatabasePayload()
  await update(dbRef(db, '/'), payload)
  await loadCmsData(true)
}

export async function saveSettings(newSettings) {
  const { db, ref: dbRef, set } = await getAdminFirebaseDb()
  const merged = { ...DEFAULT_SITE_SETTINGS, ...newSettings, updatedAt: Date.now() }
  await set(dbRef(db, 'settings'), merged)
  state.settings = mergeSiteSettings(merged)
  state.usingSeedFallback = false
}

export async function saveBlogAuthors(authorsList) {
  const { db, ref: dbRef, update } = await getAdminFirebaseDb()
  const cleaned = normalizeBlogAuthors(authorsList, true)
  const updatedAt = Date.now()
  await update(dbRef(db, 'settings'), {
    blogAuthors: cleaned,
    blogAuthorsManaged: true,
    updatedAt,
  })
  state.settings = mergeSiteSettings({
    ...state.settings,
    blogAuthors: cleaned,
    blogAuthorsManaged: true,
    updatedAt,
  })
  state.usingSeedFallback = false
  return cleaned
}

export async function saveBlogSidebarConfig(config) {
  const { db, ref: dbRef, update } = await getAdminFirebaseDb()
  const cleaned = normalizeBlogSidebarConfig(config)
  const updatedAt = Date.now()
  await update(dbRef(db, 'settings'), {
    blogSidebarConfig: cleaned,
    updatedAt,
  })
  state.settings = mergeSiteSettings({
    ...state.settings,
    blogSidebarConfig: cleaned,
    updatedAt,
  })
  state.usingSeedFallback = false
  return cleaned
}

export async function saveProject(project) {
  const { db, ref: dbRef, set } = await getAdminFirebaseDb()
  const now = Date.now()
  const id = project.id || `PRJ-${now.toString(36).toUpperCase()}`
  const payload = {
    ...project,
    id,
    createdAt: project.createdAt || now,
    updatedAt: now,
  }
  delete payload._key
  await set(dbRef(db, `projects/${id}`), payload)
  await loadCmsData(true)
  return payload
}

export async function deleteProject(id) {
  const { db, ref: dbRef, remove } = await getAdminFirebaseDb()
  await remove(dbRef(db, `projects/${id}`))
  await loadCmsData(true)
}

export async function saveProduct(product) {
  const { db, ref: dbRef, set } = await getAdminFirebaseDb()
  const now = Date.now()
  const id = product.id || `PRD-${now.toString(36).toUpperCase()}`
  const payload = {
    ...product,
    id,
    createdAt: product.createdAt || now,
    updatedAt: now,
  }
  delete payload._key
  await set(dbRef(db, `products/${id}`), payload)
  await loadCmsData(true)
  return payload
}

export async function deleteProduct(id) {
  const { db, ref: dbRef, remove } = await getAdminFirebaseDb()
  await remove(dbRef(db, `products/${id}`))
  await loadCmsData(true)
}

export async function saveCategory(nodeName, category, idKey = 'id') {
  const { db, ref: dbRef, set } = await getAdminFirebaseDb()
  const now = Date.now()
  const id = category[idKey] || `CAT-${now.toString(36).toUpperCase()}`
  const payload = { ...category, [idKey]: id }
  if (idKey === 'ID') payload.Updated_at = now
  delete payload._key
  await set(dbRef(db, `${nodeName}/${id}`), payload)
  await loadCmsData(true)
  return payload
}

export async function deleteCategory(nodeName, id) {
  const { db, ref: dbRef, remove } = await getAdminFirebaseDb()
  await remove(dbRef(db, `${nodeName}/${id}`))
  await loadCmsData(true)
}

export async function saveBlogPost(post) {
  const { db, ref: dbRef, set } = await getAdminFirebaseDb()
  const now = Date.now()
  const id = post.ID || `POST-${now.toString(36).toUpperCase()}`
  const payload = {
    ...post,
    ID: id,
    Created_at: post.Created_at || now,
    Updated_at: now,
    Published_at: post.Status === 'published' ? post.Published_at || now : post.Published_at || now,
  }
  delete payload._key
  await set(dbRef(db, `blog_posts/${id}`), payload)
  await loadCmsData(true)
  return payload
}

export async function deleteBlogPost(id) {
  const { db, ref: dbRef, remove } = await getAdminFirebaseDb()
  await remove(dbRef(db, `blog_posts/${id}`))
  await loadCmsData(true)
}

export async function loadLeads() {
  const { db, ref: dbRef, get } = await getAdminFirebaseDb()
  const snap = await get(dbRef(db, 'leads'))
  const arr = mapToArray(snap.exists() ? snap.val() : null)
  state.leads = arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  return state.leads
}

export async function updateLeadStatus(id, status) {
  const { db, ref: dbRef, update } = await getAdminFirebaseDb()
  await update(dbRef(db, `leads/${id}`), { status })
  await loadLeads()
}

export async function deleteLead(id) {
  const { db, ref: dbRef, remove } = await getAdminFirebaseDb()
  await remove(dbRef(db, `leads/${id}`))
  await loadLeads()
}

// ─── Private Admin Image/PDF Compression & Metadata Presets (Firebase RTDB: /image_presets) ─

export function createEmptyImagePreset(overrides = {}) {
  return {
    id: '',
    name: '',
    note: '',
    isDefault: false,
    applyCompress: true,
    applySeo: false,
    applyMetadata: true,
    applyWatermark: false,
    // Image compression & resize
    format: 'webp',
    quality: 85,
    resizeMode: 'none',
    rW: 1920,
    rH: 1080,
    fitMode: 'cover',
    pct: 50,
    maxW: 1920,
    maxH: 1080,
    lockAspect: true,
    stripMetadata: false,
    // PDF compression
    pdfDpi: 120,
    pdfQ: 70,
    // SEO batch rename
    seoEnabled: false,
    seoPrefix: '',
    seoSuffix: '',
    seoKeepOriginal: false,
    // Brand Logo / Text Watermark
    wmMode: 'none', // none | logo | text | tile
    wmLogoDataUrl: '',
    wmText: '',
    wmTextColor: '#ffffff',
    wmPosition: 'br',
    wmX: null,
    wmY: null,
    wmScale: 18,
    wmOpacity: 55,
    wmMargin: 3,
    wmRadius: 0,
    // Photoshop XMP Metadata (16 fields + rating + GPS)
    mTitle: '',
    mAuthor: '',
    mAuthorTitle: '',
    mDesc: '',
    mDescWriter: '',
    mKeywords: '',
    mCopyrightStatus: 'Copyrighted',
    mDate: '', // Empty = keep/use today's date dynamically
    mCopyright: '',
    mCopyrightURL: '',
    mCredit: '',
    mSource: '',
    mCity: '',
    mCountry: '',
    mJob: '',
    rating: 0,
    gpsLat: '',
    gpsLng: '',
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  }
}

export function normalizeImagePreset(raw = {}) {
  const base = createEmptyImagePreset()
  const out = { ...base }
  for (const key of Object.keys(base)) {
    if (raw[key] !== undefined && raw[key] !== null) {
      out[key] = raw[key]
    }
  }
  out.id = String(out.id || raw._key || '').trim()
  out.name = String(out.name || '').trim()
  out.note = String(out.note || '').trim()
  out.isDefault = Boolean(out.isDefault)
  out.applyCompress = out.applyCompress !== false
  out.applySeo = Boolean(out.applySeo)
  out.applyMetadata = out.applyMetadata !== false
  out.applyWatermark = Boolean(out.applyWatermark)
  out.quality = Math.max(1, Math.min(100, Number(out.quality) || 85))
  out.rW = Math.max(1, Number(out.rW) || 1920)
  out.rH = Math.max(1, Number(out.rH) || 1080)
  out.fitMode = ['cover', 'contain', 'stretch'].includes(out.fitMode) ? out.fitMode : 'cover'
  out.pct = Math.max(5, Math.min(200, Number(out.pct) || 50))
  out.maxW = Math.max(1, Number(out.maxW) || 1920)
  out.maxH = Math.max(1, Number(out.maxH) || 1080)
  out.lockAspect = out.lockAspect !== false
  out.stripMetadata = Boolean(out.stripMetadata)
  out.pdfDpi = Number(out.pdfDpi) || 120
  out.pdfQ = Math.max(10, Math.min(100, Number(out.pdfQ) || 70))
  out.seoEnabled = Boolean(out.seoEnabled)
  out.seoKeepOriginal = Boolean(out.seoKeepOriginal)
  out.wmMode = ['none', 'logo', 'text', 'tile'].includes(out.wmMode) ? out.wmMode : 'none'
  out.wmLogoDataUrl = String(out.wmLogoDataUrl || '')
  out.wmText = String(out.wmText || '')
  out.wmTextColor = String(out.wmTextColor || '#ffffff')
  out.wmPosition = ['tl', 'tc', 'tr', 'ml', 'mc', 'mr', 'bl', 'bc', 'br'].includes(out.wmPosition)
    ? out.wmPosition
    : 'br'
  out.wmX =
    raw.wmX !== null && raw.wmX !== undefined && Number.isFinite(Number(raw.wmX))
      ? Math.max(0, Math.min(1, Number(raw.wmX)))
      : null
  out.wmY =
    raw.wmY !== null && raw.wmY !== undefined && Number.isFinite(Number(raw.wmY))
      ? Math.max(0, Math.min(1, Number(raw.wmY)))
      : null
  out.wmScale = Math.max(5, Math.min(60, Number(out.wmScale) || 18))
  out.wmOpacity = Math.max(10, Math.min(100, Number(out.wmOpacity) || 55))
  out.wmMargin = Math.max(0, Math.min(15, Number(out.wmMargin) ?? 3))
  out.wmRadius = Math.max(0, Math.min(50, Number(out.wmRadius) || 0))
  out.rating = Math.max(0, Math.min(5, Math.round(Number(out.rating) || 0)))
  out.createdAt = Number(out.createdAt) || 0
  out.updatedAt = Number(out.updatedAt) || 0
  return out
}

function isPermissionDeniedError(err) {
  const msg = String(err?.code || err?.message || '').toLowerCase()
  return msg.includes('permission_denied') || msg.includes('permission denied')
}

export async function loadImagePresets() {
  state.imagePresetsLoading = true
  state.imagePresetsError = ''
  try {
    const { db, ref: dbRef, get } = await getAdminFirebaseDb()
    const snap = await get(dbRef(db, 'image_presets'))
    const rawArr = mapToArray(snap.exists() ? snap.val() : null)
    state.imagePresets = rawArr
      .map((item) => normalizeImagePreset(item))
      .filter((item) => item.id && item.name)
      .sort(
        (a, b) =>
          (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0) ||
          (b.updatedAt || 0) - (a.updatedAt || 0) ||
          a.name.localeCompare(b.name, 'vi'),
      )
    return state.imagePresets
  } catch (err) {
    state.imagePresetsError = isPermissionDeniedError(err)
      ? 'PERMISSION_DENIED'
      : String(err?.message || 'Không thể tải danh sách Preset từ Firebase.')
    throw err
  } finally {
    state.imagePresetsLoading = false
  }
}

export async function saveImagePreset(preset) {
  const { db, ref: dbRef, update } = await getAdminFirebaseDb()
  const now = Date.now()
  const norm = normalizeImagePreset(preset)
  if (!norm.name) throw new Error('Vui lòng nhập tên Preset.')

  const id = norm.id || `PST-${now.toString(36).toUpperCase()}`
  const payload = {
    ...norm,
    id,
    createdAt: norm.createdAt || now,
    updatedAt: now,
  }

  const updates = { [`image_presets/${id}`]: payload }
  if (payload.isDefault) {
    for (const existing of state.imagePresets) {
      if (existing.id && existing.id !== id && existing.isDefault) {
        updates[`image_presets/${existing.id}/isDefault`] = false
      }
    }
  }

  await update(dbRef(db), updates)
  await loadImagePresets()
  return payload
}

export async function setDefaultImagePreset(targetId = '') {
  const { db, ref: dbRef, update } = await getAdminFirebaseDb()
  const updates = {}
  for (const existing of state.imagePresets) {
    const shouldBeDefault = Boolean(targetId && existing.id === targetId)
    if (Boolean(existing.isDefault) !== shouldBeDefault) {
      updates[`image_presets/${existing.id}/isDefault`] = shouldBeDefault
    }
  }
  if (Object.keys(updates).length) {
    await update(dbRef(db), updates)
    await loadImagePresets()
  }
  return state.imagePresets
}

export async function deleteImagePreset(id) {
  const { db, ref: dbRef, remove } = await getAdminFirebaseDb()
  await remove(dbRef(db, `image_presets/${id}`))
  await loadImagePresets()
}
