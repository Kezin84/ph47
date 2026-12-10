<template>
  <div class="authors-box">
    <!-- Full Manager Header (when not modal-only) -->
    <template v-if="!modalOnly">
      <div class="authors-head">
        <div>
          <h3>Quản lý Tác giả Blog (E-E-A-T)</h3>
          <p>
            Tạo &amp; cập nhật hồ sơ Kiến trúc sư / Tác giả — chỉnh sửa ảnh, chức danh hoặc tiểu sử tại đây sẽ tự động đồng bộ lên tất cả bài viết đã đăng.
          </p>
        </div>
        <button type="button" class="btn btn--primary btn--sm" @click="openCreate">
          <Plus :size="15" /> Tạo tác giả mới
        </button>
      </div>

      <!-- Authors Grid -->
      <div v-if="authors.length" class="authors-grid">
        <div v-for="author in authors" :key="author.id" class="author-admin-card">
          <div class="author-admin-top">
            <div class="author-admin-av">
              <img
                v-if="author.avatar"
                :src="author.avatar"
                :alt="author.avatarAlt || author.name"
              />
              <span v-else>{{ getInitials(author.name) }}</span>
            </div>
            <div class="author-admin-id">
              <div class="author-admin-name-row">
                <strong>{{ author.name }}</strong>
                <span v-if="author.isDefault" class="badge badge--ok">Mặc định</span>
              </div>
              <small v-if="author.role">{{ author.role }}</small>
              <span class="author-post-count">{{ countPostsBy(author) }} bài viết</span>
            </div>
          </div>

          <p v-if="author.bio" class="author-admin-bio">{{ author.bio }}</p>
          <a
            v-if="author.profileUrl"
            :href="author.profileUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="author-admin-link"
          >
            <ExternalLink :size="12" /> {{ author.profileUrl }}
          </a>

          <div class="author-admin-actions">
            <button type="button" class="btn btn--outline btn--sm" @click="openEdit(author)">
              <Pencil :size="13" /> Sửa
            </button>
            <button
              v-if="!author.isDefault"
              type="button"
              class="btn btn--outline btn--sm"
              :disabled="saving"
              @click="setDefault(author)"
            >
              <Star :size="13" /> Đặt mặc định
            </button>
            <button
              type="button"
              class="btn btn--danger btn--sm"
              style="margin-left: auto"
              :disabled="saving || authors.length <= 1"
              :title="authors.length <= 1 ? 'Cần giữ ít nhất 1 tác giả' : 'Xóa tác giả'"
              @click="removeAuthor(author)"
            >
              <Trash2 :size="13" />
            </button>
          </div>
        </div>
      </div>
      <p v-else class="authors-empty">
        Chưa có tác giả nào. Bấm "+ Tạo tác giả mới" để thêm hồ sơ tác giả chuẩn E-E-A-T.
      </p>
    </template>

    <!-- Create / Edit Author Modal -->
    <Teleport to="body">
      <div v-if="draft" class="author-modal-backdrop" @click.self="closeModal">
        <div class="author-modal-card" role="dialog" aria-modal="true">
          <div class="author-modal-head">
            <div>
              <h3>{{ isEditing ? 'Chỉnh sửa Tác giả' : 'Tạo Tác giả Blog mới' }}</h3>
              <p>Hồ sơ tác giả hiển thị ở cuối bài Blog và trong dữ liệu có cấu trúc JSON-LD (E-E-A-T).</p>
            </div>
            <button type="button" class="author-modal-close" aria-label="Đóng" @click="closeModal">
              <X :size="18" />
            </button>
          </div>

          <form class="author-modal-body" @submit.prevent="submitAuthor">
            <div class="form-grid-2">
              <div class="field">
                <label>Tên tác giả *</label>
                <input
                  v-model.trim="draft.name"
                  required
                  placeholder="VD: KTS. Đ. Phương / KTS. Minh Anh"
                />
              </div>
              <div class="field">
                <label>Chức danh chuyên môn</label>
                <input
                  v-model.trim="draft.role"
                  placeholder="VD: Kiến trúc sư Chủ trì — PH47 DESIGN"
                />
              </div>
            </div>

            <div class="field">
              <label>Tiểu sử kinh nghiệm (Author Bio — E-E-A-T)</label>
              <textarea
                v-model.trim="draft.bio"
                rows="3"
                placeholder="VD: Hơn 8 năm kinh nghiệm tư vấn thiết kế kiến trúc, nội thất và nhà ở tại Phú Yên, Đắk Lắk và toàn quốc..."
              ></textarea>
            </div>

            <div class="field">
              <label>Link hồ sơ tác giả / LinkedIn / Facebook (tùy chọn — chuẩn Schema sameAs)</label>
              <input
                v-model.trim="draft.profileUrl"
                placeholder="https://facebook.com/... hoặc https://linkedin.com/in/..."
              />
            </div>

            <MultiImageUploader
              :model-value="draftAvatarArr"
              :multiple="false"
              label="Ảnh đại diện Tác giả (WebP · Điền Alt SEO)"
              folder="authors"
              :default-alt-prefix="draft.name ? `${draft.name} — ${draft.role || 'PH47 DESIGN'}` : 'Tác giả PH47 DESIGN'"
              replace-label="Thay ảnh tác giả"
              @update:model-value="onDraftAvatarUpdate"
            />

            <label class="author-default-check">
              <input v-model="draft.isDefault" type="checkbox" style="width: auto" />
              <span>Đặt làm tác giả mặc định khi tạo bài Blog mới</span>
            </label>

            <div class="author-modal-foot">
              <button type="button" class="btn btn--outline" :disabled="saving" @click="closeModal">
                Hủy
              </button>
              <button type="submit" class="btn btn--primary" :disabled="saving || !draft.name">
                <Save :size="15" />
                {{ saving ? 'Đang lưu...' : isEditing ? 'Cập nhật tác giả' : 'Tạo tác giả' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Plus, Pencil, Star, Trash2, ExternalLink, X, Save } from 'lucide-vue-next'
import MultiImageUploader from './MultiImageUploader.vue'
import { useSiteStore, saveBlogAuthors } from '../services/cmsService.js'
import { normalizeBlogAuthors } from '../../shared/siteDefaults.js'
import { slugifyVi } from '../../shared/blogSeo.js'

const props = defineProps({
  modalOnly: { type: Boolean, default: false },
})

const emit = defineEmits(['saved', 'notify'])

const store = useSiteStore()
const saving = ref(false)
const draft = ref(null)
const isEditing = ref(false)

const authors = computed(() =>
  normalizeBlogAuthors(store.settings.blogAuthors, Boolean(store.settings.blogAuthorsManaged)),
)

const draftAvatarArr = computed(() =>
  draft.value?.avatar ? [{ url: draft.value.avatar, alt: draft.value.avatarAlt || '' }] : [],
)

function onDraftAvatarUpdate(arr) {
  if (!draft.value) return
  draft.value.avatar = arr[0]?.url || ''
  draft.value.avatarAlt = arr[0]?.alt || ''
}

function getInitials(name = '') {
  return (
    String(name || 'P')
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((s) => s[0])
      .join('')
      .toUpperCase() || 'P'
  )
}

function countPostsBy(author) {
  const targetName = String(author.name || '').trim().toLowerCase()
  return (store.blogPosts || []).filter(
    (p) =>
      p.Author_ID === author.id ||
      (!p.Author_ID && String(p.Author || '').trim().toLowerCase() === targetName),
  ).length
}

function openCreate() {
  isEditing.value = false
  draft.value = {
    id: '',
    name: '',
    role: 'Kiến trúc sư — PH47 DESIGN',
    bio: '',
    avatar: '',
    avatarAlt: '',
    profileUrl: '',
    isDefault: authors.value.length === 0,
  }
}

function openEdit(author) {
  if (!author) return
  isEditing.value = true
  draft.value = {
    id: author.id,
    name: author.name || '',
    role: author.role || '',
    bio: author.bio || '',
    avatar: author.avatar || '',
    avatarAlt: author.avatarAlt || '',
    profileUrl: author.profileUrl || '',
    isDefault: Boolean(author.isDefault),
  }
}

function closeModal() {
  if (saving.value) return
  draft.value = null
}

async function submitAuthor() {
  if (!draft.value || !draft.value.name) return
  saving.value = true
  try {
    const cleanName = draft.value.name.trim()
    const cleanId =
      draft.value.id || `author-${slugifyVi(cleanName) || 'member'}-${Date.now().toString(36).slice(-4)}`

    const entry = {
      id: cleanId,
      name: cleanName,
      role: String(draft.value.role || '').trim(),
      bio: String(draft.value.bio || '').trim(),
      avatar: String(draft.value.avatar || '').trim(),
      avatarAlt: String(draft.value.avatarAlt || '').trim() || cleanName,
      profileUrl: String(draft.value.profileUrl || '').trim(),
      isDefault: Boolean(draft.value.isDefault),
    }

    const list = authors.value.map((a) => ({
      ...a,
      isDefault: entry.isDefault ? false : a.isDefault,
    }))
    const idx = list.findIndex((a) => a.id === entry.id)
    if (idx >= 0) list[idx] = entry
    else list.push(entry)

    await saveBlogAuthors(list)
    emit('saved', entry)
    emit('notify', isEditing.value ? `Đã cập nhật tác giả "${entry.name}".` : `Đã tạo tác giả "${entry.name}"!`)
    draft.value = null
  } catch (err) {
    emit('notify', 'Lỗi lưu tác giả: ' + (err?.message || 'Kiểm tra kết nối Firebase.'), 'err')
  } finally {
    saving.value = false
  }
}

async function setDefault(author) {
  saving.value = true
  try {
    const next = authors.value.map((a) => ({ ...a, isDefault: a.id === author.id }))
    await saveBlogAuthors(next)
    emit('notify', `Đã đặt "${author.name}" làm tác giả mặc định.`)
  } catch (err) {
    emit('notify', 'Lỗi cập nhật tác giả mặc định: ' + err?.message, 'err')
  } finally {
    saving.value = false
  }
}

async function removeAuthor(author) {
  if (authors.value.length <= 1) return
  if (!confirm(`Xóa tác giả "${author.name}" khỏi danh sách? (Các bài đã đăng vẫn giữ tên tác giả cũ.)`)) return
  saving.value = true
  try {
    const next = authors.value.filter((a) => a.id !== author.id)
    await saveBlogAuthors(next)
    emit('notify', `Đã xóa tác giả "${author.name}".`)
  } catch (err) {
    emit('notify', 'Lỗi xóa tác giả: ' + err?.message, 'err')
  } finally {
    saving.value = false
  }
}

defineExpose({ openCreate, openEdit })
</script>

<style scoped>
.authors-box {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 20px 22px;
  margin-top: 20px;
}

.authors-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.authors-head h3 {
  margin: 0 0 4px;
  font-size: 1.2rem;
}

.authors-head p {
  margin: 0;
  font-size: 0.84rem;
  color: var(--ink-muted);
  max-width: 680px;
}

.authors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 14px;
}

.author-admin-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.author-admin-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-admin-av {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--navy);
  color: var(--bronze-bright);
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 700;
  flex-shrink: 0;
  border: 1.5px solid var(--border-bronze);
}

.author-admin-av img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-admin-id {
  min-width: 0;
  flex: 1;
}

.author-admin-name-row {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.author-admin-name-row strong {
  font-size: 0.94rem;
  color: var(--navy);
}

.author-admin-id small {
  display: block;
  font-size: 0.78rem;
  color: var(--taupe);
  margin-top: 2px;
}

.author-post-count {
  display: inline-block;
  margin-top: 3px;
  font-size: 0.72rem;
  color: var(--ink-subtle);
}

.author-admin-bio {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.52;
  color: var(--ink-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.author-admin-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.75rem;
  color: var(--taupe);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.author-admin-actions {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.authors-empty {
  margin: 0;
  font-size: 0.85rem;
  color: var(--ink-subtle);
}

/* Modal */
.author-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(13, 22, 34, 0.68);
  backdrop-filter: blur(5px);
  display: grid;
  place-items: center;
  padding: 20px;
}

.author-modal-card {
  width: 100%;
  max-width: 640px;
  max-height: 92vh;
  overflow-y: auto;
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
}

.author-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 20px 24px 16px;
  border-bottom: 1px solid var(--border);
}

.author-modal-head h3 {
  margin: 0 0 4px;
  font-size: 1.35rem;
}

.author-modal-head p {
  margin: 0;
  font-size: 0.82rem;
  color: var(--ink-muted);
}

.author-modal-close {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--bg-cream);
  display: grid;
  place-items: center;
  cursor: pointer;
  flex-shrink: 0;
}

.author-modal-body {
  padding: 20px 24px 22px;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.author-default-check {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  margin-bottom: 16px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--navy);
  cursor: pointer;
}

.author-modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

@media (max-width: 640px) {
  .form-grid-2 {
    grid-template-columns: 1fr;
  }
  .author-modal-head,
  .author-modal-body {
    padding: 16px 18px;
  }
}
</style>
