<template>
  <div class="login-page">
    <div class="login-card">
      <RouterLink to="/" class="login-logo">
        <BrandLogo :height="46" />
      </RouterLink>
      <h1>Đăng nhập Quản trị</h1>
      <p class="login-sub">Khu vực quản lý Dự án, Sản phẩm (Upload WebP) và Blog SEO PH47 DESIGN.</p>

      <form @submit.prevent="onLogin">
        <div class="field">
          <label>Email Admin</label>
          <input v-model="email" type="email" required placeholder="admin@ph47design.vn" autocomplete="username" />
        </div>
        <div class="field">
          <label>Mật khẩu</label>
          <input v-model="password" type="password" required placeholder="••••••••" autocomplete="current-password" />
        </div>

        <p v-if="errorMsg" class="login-err">{{ errorMsg }}</p>
        <p v-else-if="notice" class="login-warn">{{ notice }}</p>

        <button type="submit" class="btn btn--primary" :disabled="loading" style="width: 100%">
          {{ loading ? 'Đang xác thực...' : 'Đăng nhập Admin' }}
        </button>
      </form>

      <RouterLink to="/" class="back-link">← Quay lại trang chủ PH47 DESIGN</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase.js'
import BrandLogo from '../components/BrandLogo.vue'
import { applyPageHead } from '../composables/useHead.js'

defineProps({
  notice: { type: String, default: '' },
})

const emit = defineEmits(['authenticated'])
const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')

const LOGIN_TIMEOUT_MS = 15000

onMounted(() => {
  applyPageHead({
    title: 'Đăng nhập Quản trị — PH47 DESIGN',
    description: 'Trang đăng nhập quản trị nội bộ.',
    robots: 'noindex, nofollow',
    canonicalPath: '/admin',
  })
})

async function onLogin() {
  loading.value = true
  errorMsg.value = ''
  let timeoutId = null
  try {
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        const err = new Error('auth/timeout')
        err.code = 'auth/timeout'
        reject(err)
      }, LOGIN_TIMEOUT_MS)
    })
    await Promise.race([
      signInWithEmailAndPassword(auth, email.value.trim(), password.value),
      timeoutPromise,
    ])
    emit('authenticated')
  } catch (err) {
    const code = err?.code || ''
    if (code === 'auth/timeout') {
      errorMsg.value =
        'Kết nối tới máy chủ xác thực bị quá thời gian (15s). Vui lòng kiểm tra mạng hoặc tắt trình chặn quảng cáo rồi thử lại.'
    } else if (code === 'auth/network-request-failed') {
      errorMsg.value = 'Lỗi kết nối mạng tới máy chủ Firebase Auth. Vui lòng kiểm tra Internet rồi thử lại.'
    } else if (code === 'auth/too-many-requests') {
      errorMsg.value = 'Thử đăng nhập quá nhiều lần. Vui lòng đợi vài phút rồi thử lại.'
    } else if (code === 'auth/configuration-not-found' || code === 'auth/operation-not-allowed') {
      errorMsg.value =
        'Bạn chưa bật Email/Password trong Firebase Console → Authentication → Sign-in method.'
    } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      errorMsg.value = 'Sai email hoặc mật khẩu Admin.'
    } else {
      errorMsg.value = 'Không đăng nhập được: ' + (err?.message || code)
    }
  } finally {
    if (timeoutId) clearTimeout(timeoutId)
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--navy-deep) 0%, var(--navy) 55%, #2a3a50 100%);
  display: grid;
  place-items: center;
  padding: 24px;
}

.login-card {
  width: 100%;
  max-width: 440px;
  background: var(--bg-cream);
  border-radius: var(--radius-lg);
  padding: 36px 32px;
  box-shadow: var(--shadow-lg);
  border-top: 3px solid var(--bronze);
}

.login-logo {
  display: inline-block;
  margin-bottom: 18px;
}

.login-card h1 {
  font-size: 2rem;
  margin-bottom: 6px;
}

.login-sub {
  margin: 0 0 24px;
  font-size: 0.88rem;
  color: var(--ink-muted);
}

.login-err {
  margin: 0 0 14px;
  padding: 10px 12px;
  background: #fdecec;
  border: 1px solid #f0b8b8;
  border-radius: 4px;
  color: #8b2020;
  font-size: 0.82rem;
}

.login-warn {
  margin: 0 0 14px;
  padding: 10px 12px;
  background: #fdf6ea;
  border: 1px solid #e4c595;
  border-radius: 4px;
  color: #7a4b0c;
  font-size: 0.82rem;
  line-height: 1.45;
}

.back-link {
  display: inline-block;
  margin-top: 18px;
  font-size: 0.84rem;
  color: var(--taupe);
}
</style>
