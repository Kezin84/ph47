import { reactive } from 'vue'
import { ref as dbRef, get, set, remove, push, update } from 'firebase/database'
import { db } from '../firebase.js'
import { DEFAULT_SITE_SETTINGS } from '../../shared/siteDefaults.js'
import {
  SEED_PROJECT_CATEGORIES,
  SEED_PRODUCT_CATEGORIES,
  SEED_PROJECTS,
  SEED_PRODUCTS,
  SEED_BLOG_CATEGORIES,
  SEED_BLOG_POSTS,
  buildSeedDatabasePayload,
} from '../../shared/seedData.js'

function mapToArray(val) {
  if (!val) return []
  if (Array.isArray(val)) return val.filter(Boolean)
  return Object.entries(val).map(([key, item]) => ({
    ...item,
    _key: key,
  }))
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
      const snaps = await Promise.all(
        paths.map((p) =>
          get(dbRef(db, p))
            .then((s) => (s.exists() ? s.val() : null))
            .catch(() => null),
        ),
      )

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
      state.usingSeedFallback = !hasAnyRemote

      state.settings = settingsVal
        ? { ...DEFAULT_SITE_SETTINGS, ...settingsVal }
        : { ...DEFAULT_SITE_SETTINGS }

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

export function openConsultation(subject = '', sourceUrl = '') {
  state.consultationModal.subject = subject
  state.consultationModal.sourceUrl =
    sourceUrl || (typeof window !== 'undefined' ? window.location.pathname : '/')
  state.consultationModal.open = true
}

export function closeConsultation() {
  state.consultationModal.open = false
}

export async function seedInitialDatabase() {
  const payload = buildSeedDatabasePayload()
  await update(dbRef(db, '/'), payload)
  await loadCmsData(true)
}

export async function saveSettings(newSettings) {
  const merged = { ...DEFAULT_SITE_SETTINGS, ...newSettings }
  await set(dbRef(db, 'settings'), merged)
  state.settings = merged
  state.usingSeedFallback = false
}

export async function saveProject(project) {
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
  await remove(dbRef(db, `projects/${id}`))
  await loadCmsData(true)
}

export async function saveProduct(product) {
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
  await remove(dbRef(db, `products/${id}`))
  await loadCmsData(true)
}

export async function saveCategory(nodeName, category, idKey = 'id') {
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
  await remove(dbRef(db, `${nodeName}/${id}`))
  await loadCmsData(true)
}

export async function saveBlogPost(post) {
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
  await remove(dbRef(db, `blog_posts/${id}`))
  await loadCmsData(true)
}

export async function submitLead(form) {
  const leadsRef = dbRef(db, 'leads')
  const newRef = push(leadsRef)
  const payload = {
    id: newRef.key,
    name: String(form.name || '').trim(),
    phone: String(form.phone || '').trim(),
    email: String(form.email || '').trim(),
    service: String(form.service || '').trim(),
    area: String(form.area || '').trim(),
    budget: String(form.budget || '').trim(),
    message: String(form.message || '').trim(),
    sourceUrl: String(form.sourceUrl || '').trim(),
    status: 'new',
    createdAt: Date.now(),
  }
  await set(newRef, payload)
  return payload
}

export async function loadLeads() {
  const snap = await get(dbRef(db, 'leads'))
  const arr = mapToArray(snap.exists() ? snap.val() : null)
  state.leads = arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  return state.leads
}

export async function updateLeadStatus(id, status) {
  await update(dbRef(db, `leads/${id}`), { status })
  await loadLeads()
}

export async function deleteLead(id) {
  await remove(dbRef(db, `leads/${id}`))
  await loadLeads()
}
