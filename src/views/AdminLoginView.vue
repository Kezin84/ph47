<template>
  <div class="login-page">
    <div class="login-card">
      <RouterLink to="/" class="login-logo">
        <BrandLogo :height="46" />
      </RouterLink>
      <h1>Đăng nhập Quản trị</h1>
      <p class="login-sub">Khu vực quản lý Dự án, Sản phẩm (Upload WebP) và Blog SEO PH_47 DESIGN.</p>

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

        <button type="submit" class="btn btn--primary" :disabled="loading" style="width: 100%">
          {{ loading ? 'Đang xác thực...' : 'Đăng nhập Admin' }}
        </button>
      </form>

      <details class="setup-tip">
        <summary>Lần đầu thiết lập tài khoản Admin trên Firebase?</summary>
        <ol>
          <li>Mở <strong>Firebase Console → Project ph47-a39c8 → Authentication → Sign-in method</strong> và bật <strong>Email/Password</strong>.</li>
          <li>Vào tab <strong>Users → Add user</strong> để tạo 1 tài khoản Email + Mật khẩu quản trị duy nhất.</li>
          <li>Dán nội dung file <code>database.rules.json</code> vào <strong>Realtime Database → Rules</strong> rồi bấm Publish.</li>
        </ol>
      </details>

      <RouterLink to="/" class="back-link">← Quay lại trang chủ PH_47 DESIGN</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase.js'
import BrandLogo from '../components/BrandLogo.vue'
import { applyPageHead } from '../composables/useHead.js'

const router = useRouter()
const route = useRoute()
const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')

onMounted(() => {
  applyPageHead({
    title: 'Đăng nhập Quản trị — PH_47 DESIGN',
    description: 'Trang đăng nhập quản trị nội bộ.',
    robots: 'noindex, nofollow',
    canonicalPath: '/login',
  })
})

async function onLogin() {
  loading.value = true
  errorMsg.value = ''
  try {
    await signInWithEmailAndPassword(auth, email.value.trim(), password.value)
    const redirect = String(route.query.redirect || '/admin')
    router.replace(redirect)
  } catch (err) {
    const code = err?.code || ''
    if (code === 'auth/configuration-not-found' || code === 'auth/operation-not-allowed') {
      errorMsg.value =
        'Bạn chưa bật Email/Password trong Firebase Console → Authentication → Sign-in method.'
    } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      errorMsg.value = 'Sai email hoặc mật khẩu Admin.'
    } else {
      errorMsg.value = 'Không đăng nhập được: ' + (err?.message || code)
    }
  } finally {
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

.setup-tip {
  margin-top: 22px;
  padding: 12px 14px;
  background: var(--bg-cream-alt);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 0.8rem;
  color: var(--ink-muted);
}

.setup-tip summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--navy);
}

.setup-tip ol {
  margin: 10px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 6px;
}

.back-link {
  display: inline-block;
  margin-top: 18px;
  font-size: 0.84rem;
  color: var(--taupe);
}
</style>
