import { reactive } from 'vue'
import {
  DEFAULT_SITE_SETTINGS,
  FIREBASE_RTDB_URL,
  mergeSiteSettings,
  normalizeBlogAuthors,
} from '../../shared/siteDefaults.js'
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
  const sourceType = form.sourceType === 'contact' ? 'contact' : 'modal'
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
  const merged = { ...DEFAULT_SITE_SETTINGS, ...newSettings }
  await set(dbRef(db, 'settings'), merged)
  state.settings = mergeSiteSettings(merged)
  state.usingSeedFallback = false
}

export async function saveBlogAuthors(authorsList) {
  const { db, ref: dbRef, update } = await getAdminFirebaseDb()
  const cleaned = normalizeBlogAuthors(authorsList, true)
  await update(dbRef(db, 'settings'), {
    blogAuthors: cleaned,
    blogAuthorsManaged: true,
  })
  state.settings = mergeSiteSettings({
    ...state.settings,
    blogAuthors: cleaned,
    blogAuthorsManaged: true,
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
