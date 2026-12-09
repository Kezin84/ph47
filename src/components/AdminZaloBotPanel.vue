<template>
  <div class="zalo-panel">
    <!-- Top Header & Master Switch -->
    <div class="editor-card">
      <div class="editor-head">
        <div>
          <div class="zalo-title-row">
            <span class="zalo-brand-pill">ZALO BOT API</span>
            <h2>Cấu hình Bot Zalo Thông báo Tư vấn</h2>
          </div>
          <p class="zalo-sub">
            Tự động đẩy thông tin khách hàng về Zalo cá nhân hoặc Nhóm Zalo ngay lập tức khi có người đăng ký tư vấn, báo giá hoặc liên hệ.
          </p>
        </div>

        <div class="zalo-head-actions">
          <label class="zalo-master-switch" :class="{ 'is-on': cfg.enabled }">
            <input v-model="cfg.enabled" type="checkbox" />
            <span class="zalo-switch-track"><i class="zalo-switch-thumb"></i></span>
            <span>{{ cfg.enabled ? 'Đang BẬT gửi tự động' : 'Đang TẮT gửi tự động' }}</span>
          </label>

          <button
            v-if="hasChanges || saving"
            type="button"
            class="btn btn--primary"
            :disabled="saving"
            @click="$emit('save')"
          >
            <Save :size="15" /> {{ saving ? 'Đang lưu...' : 'Lưu cấu hình Bot' }}
          </button>
        </div>
      </div>

      <!-- 1. Bot Connection & Security Status -->
      <div class="zalo-status-card" :class="statusToneClass">
        <div class="zalo-status-main">
          <div class="zalo-avatar">
            <Bot :size="22" />
          </div>
          <div class="zalo-status-info">
            <div class="zalo-status-top">
              <strong>{{ botInfo?.display_name || cfg.botDisplayName || 'Bot Zalo PH_47' }}</strong>
              <span v-if="botInfo?.account_name" class="zalo-acct">@{{ botInfo.account_name }}</span>
              <span class="badge" :class="serverConfigured ? 'badge--ok' : 'badge--warn'">
                {{
                  checkingStatus
                    ? 'Đang kiểm tra...'
                    : serverConfigured
                      ? 'Đã gắn Secret ZALO_BOT_TOKEN an toàn'
                      : 'Chưa gắn Secret ZALO_BOT_TOKEN trên Server'
                }}
              </span>
            </div>
            <p class="zalo-status-meta">
              <template v-if="botInfo">
                Bot ID: <code>{{ botInfo.id }}</code> · Loại: <strong>{{ botInfo.account_type || 'BASIC' }}</strong> ·
                {{ botInfo.can_join_groups ? 'Hỗ trợ mời vào Nhóm Zalo' : 'Chỉ chat cá nhân' }}
              </template>
              <template v-else-if="statusError">
                {{ statusError }}
              </template>
              <template v-else>
                Token được bảo mật hoàn toàn ở tầng Server (Cloudflare Secret) — không bao giờ lộ ra trình duyệt khách.
              </template>
            </p>
          </div>
          <div class="zalo-status-btns">
            <button
              type="button"
              class="btn btn--outline btn--sm"
              :disabled="checkingStatus"
              @click="handleCheckStatus"
            >
              <RefreshCw :size="14" :class="{ 'is-spin': checkingStatus }" />
              {{ checkingStatus ? 'Đang kiểm tra...' : 'Kiểm tra Bot' }}
            </button>
            <a
              :href="cfg.creatorUrl || 'https://zalo.me/s/botcreator/'"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--outline btn--sm"
            >
              <ExternalLink :size="14" /> Zalo Bot Creator
            </a>
          </div>
        </div>

        <!-- Cloudflare Secret Setup Guide (only when server env ZALO_BOT_TOKEN is missing) -->
        <div v-if="!checkingStatus && !serverConfigured" class="zalo-secret-guide">
          <div class="zalo-secret-guide__head">
            <ShieldAlert :size="16" />
            <strong>Cách kích hoạt Token bảo mật trên Cloudflare Workers (chỉ làm 1 lần):</strong>
          </div>
          <ol>
            <li>
              Mở <strong>Cloudflare Dashboard → Workers &amp; Pages → ph47-design → Settings → Variables and Secrets</strong>.
            </li>
            <li>
              Bấm <strong>Add</strong> → Chọn Type là <strong>Secret</strong> → Tên biến:
              <code class="zalo-code-copy" @click="copyText('ZALO_BOT_TOKEN', 'tên biến ZALO_BOT_TOKEN')">ZALO_BOT_TOKEN</code>
              → Dán Token Bot Zalo của bạn vào Value → <strong>Save &amp; Deploy</strong>.
            </li>
          </ol>
          <div class="zalo-temp-token-row">
            <label>Hoặc dán Token test tạm trong phiên này để quét Chat ID / gửi thử ngay (không lưu lên database):</label>
            <div class="zalo-inline-input">
              <input
                v-model.trim="tempToken"
                type="password"
                autocomplete="off"
                placeholder="Dán token chỉ để test tạm trong phiên Admin..."
              />
              <button
                type="button"
                class="btn btn--primary btn--sm"
                :disabled="!tempToken || checkingStatus"
                @click="handleCheckStatus"
              >
                Kiểm tra Token
              </button>
            </div>
          </div>
        </div>

        <!-- Group Invite Link Quick Strip -->
        <div class="zalo-invite-row">
          <div class="field" style="margin-bottom: 0; flex: 1">
            <label>Link chia sẻ mời Bot vào Nhóm Zalo (lưu tiện quản lý)</label>
            <div class="zalo-inline-input">
              <input
                v-model="cfg.inviteLink"
                placeholder="https://bot.zaloplatforms.com/groups/invite/..."
              />
              <button
                type="button"
                class="btn btn--outline btn--sm"
                :disabled="!cfg.inviteLink"
                @click="copyText(cfg.inviteLink, 'link mời nhóm')"
              >
                <Copy :size="14" /> Copy
              </button>
              <a
                v-if="cfg.inviteLink"
                :href="cfg.inviteLink"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--outline btn--sm"
              >
                <ExternalLink :size="14" /> Mở
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 2. Recipients & 1-Click Chat ID Scanner -->
    <div class="editor-card">
      <div class="sub-head-row">
        <div>
          <h3>Người nhận &amp; Nhóm Zalo ({{ activeRecipientsCount }}/{{ cfg.recipients.length }} đang bật)</h3>
          <p class="zalo-sub" style="margin-top: 3px">
            Hỗ trợ gửi đồng thời tới nhiều tài khoản Zalo cá nhân hoặc Nhóm Zalo của đội ngũ tư vấn PH_47.
          </p>
        </div>
        <button
          type="button"
          class="btn btn--bronze btn--sm"
          :disabled="scanning"
          @click="handleScanUpdates"
        >
          <Radio :size="14" :class="{ 'is-spin': scanning }" />
          {{ scanning ? 'Đang quét tin nhắn Zalo...' : 'Quét Chat ID mới từ Zalo' }}
        </button>
      </div>

      <!-- 3-Step Visual Guide for Chat ID -->
      <div class="zalo-guide-steps">
        <div class="zalo-step-item">
          <span class="zalo-step-num">1</span>
          <span>Mở Zalo, nhắn 1 tin bất kỳ (VD: <strong>hi</strong>) cho <strong>{{ botInfo?.display_name || cfg.botDisplayName || 'Bot Zalo' }}</strong> — hoặc mời Bot vào Nhóm Zalo rồi nhắn trong nhóm.</span>
        </div>
        <div class="zalo-step-item">
          <span class="zalo-step-num">2</span>
          <span>Bấm nút <strong>"Quét Chat ID mới từ Zalo"</strong> ngay góc phải phía trên.</span>
        </div>
        <div class="zalo-step-item">
          <span class="zalo-step-num">3</span>
          <span>Bấm <strong>"+ Thêm người nhận"</strong> vào kết quả vừa quét rồi bấm <strong>Lưu cấu hình Bot</strong>.</span>
        </div>
      </div>

      <!-- Scanned Recent Chats Result -->
      <div v-if="scannedNotice" class="zalo-scan-notice" :class="`is-${scannedNotice.type}`">
        {{ scannedNotice.text }}
      </div>

      <div v-if="scannedChats.length" class="zalo-scanned-list">
        <div class="zalo-scanned-head">
          <strong>Đã tìm thấy {{ scannedChats.length }} cuộc trò chuyện gần nhất từ Bot:</strong>
        </div>
        <div v-for="chat in scannedChats" :key="chat.chatId" class="zalo-scanned-item">
          <div class="zalo-scanned-info">
            <div class="zalo-scanned-top">
              <span class="zalo-type-tag" :class="chat.chatType === 'GROUP' ? 'is-group' : 'is-private'">
                <Users v-if="chat.chatType === 'GROUP'" :size="12" />
                <User v-else :size="12" />
                {{ chat.chatType === 'GROUP' ? 'Nhóm Zalo' : 'Cá nhân' }}
              </span>
              <strong>{{ chat.name }}</strong>
              <code class="zalo-chatid-code">{{ chat.chatId }}</code>
            </div>
            <small v-if="chat.lastText">Tin nhắn gần nhất: "{{ chat.lastText }}"</small>
          </div>
          <button
            v-if="!hasRecipient(chat.chatId)"
            type="button"
            class="btn btn--primary btn--sm"
            @click="addRecipientFromScan(chat)"
          >
            <Plus :size="14" /> Thêm người nhận
          </button>
          <span v-else class="badge badge--ok">Đã có trong danh sách</span>
        </div>
      </div>

      <!-- Manual Add Recipient Form -->
      <div class="zalo-manual-add">
        <div class="field" style="margin-bottom: 0">
          <label>Thêm thủ công Chat ID *</label>
          <input v-model.trim="manualForm.chatId" placeholder="VD: 6ede9afa66b88fe6d6a9" />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Tên gợi nhớ (Admin tự đặt)</label>
          <input v-model.trim="manualForm.name" placeholder="VD: Nhóm Tư vấn PH_47 / Anh Phương" />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Loại trò chuyện</label>
          <select v-model="manualForm.chatType">
            <option value="PRIVATE">Zalo Cá nhân</option>
            <option value="GROUP">Nhóm Zalo</option>
          </select>
        </div>
        <div class="zalo-manual-btn-wrap">
          <button
            type="button"
            class="btn btn--outline"
            :disabled="!manualForm.chatId"
            @click="addManualRecipient"
          >
            <Plus :size="15" /> Thêm
          </button>
        </div>
      </div>

      <!-- Saved Recipients List -->
      <div v-if="cfg.recipients.length" class="zalo-recipients-list">
        <div
          v-for="(rcp, idx) in cfg.recipients"
          :key="rcp.id || rcp.chatId"
          class="zalo-rcp-row"
          :class="{ 'is-off': !rcp.enabled }"
        >
          <div class="zalo-rcp-main">
            <span class="zalo-type-tag" :class="rcp.chatType === 'GROUP' ? 'is-group' : 'is-private'">
              <Users v-if="rcp.chatType === 'GROUP'" :size="12" />
              <User v-else :size="12" />
              {{ rcp.chatType === 'GROUP' ? 'Nhóm' : 'Cá nhân' }}
            </span>
            <input
              v-model="rcp.name"
              class="zalo-rcp-name-input"
              placeholder="Tên người nhận..."
              aria-label="Tên người nhận"
            />
            <code class="zalo-chatid-code">{{ rcp.chatId }}</code>
          </div>

          <div class="zalo-rcp-actions">
            <label class="toggle-inline">
              <input v-model="rcp.enabled" type="checkbox" style="width: auto" /> Nhận tin
            </label>
            <button
              type="button"
              class="btn btn--outline btn--sm"
              :disabled="testingChatId === rcp.chatId"
              @click="handleSendTestSingle(rcp)"
            >
              <Send :size="13" />
              {{ testingChatId === rcp.chatId ? 'Đang gửi...' : 'Gửi thử' }}
            </button>
            <button
              type="button"
              class="mini-ctrl mini-ctrl--danger"
              title="Xóa người nhận"
              @click="removeRecipient(idx)"
            >
              <Trash2 :size="14" />
            </button>
          </div>
        </div>
      </div>
      <div v-else class="zalo-empty-rcp">
        Chưa có Chat ID người nhận nào. Hãy nhắn tin cho Bot Zalo rồi bấm <strong>"Quét Chat ID mới từ Zalo"</strong> ở trên để thêm chỉ với 1 click!
      </div>
    </div>

    <!-- 3. Custom Message Template + Live Zalo Chat Preview -->
    <div class="editor-card">
      <div class="sub-head-row">
        <div>
          <h3>Tùy biến Mẫu tin nhắn Zalo &amp; Xem trước Trực tiếp</h3>
          <p class="zalo-sub" style="margin-top: 3px">
            Tùy chỉnh bố cục, chọn mẫu có sẵn hoặc bấm chèn biến dữ liệu khách hàng — xem ngay kết quả hiển thị giống hệt trên Zalo.
          </p>
        </div>
        <span class="zalo-char-badge" :class="{ 'is-over': previewText.length > 1800 }">
          {{ previewText.length }} / 2000 ký tự
        </span>
      </div>

      <div class="zalo-template-grid">
        <!-- Left: Template Editor -->
        <div class="zalo-editor-col">
          <div class="zalo-presets-row">
            <span class="zalo-mini-label">Mẫu soạn sẵn:</span>
            <div class="zalo-preset-pills">
              <button
                v-for="preset in ZALO_BOT_PRESETS"
                :key="preset.id"
                type="button"
                class="zalo-preset-btn"
                :class="{ 'is-active': cfg.template.trim() === preset.template.trim() }"
                :title="preset.desc"
                @click="applyPreset(preset)"
              >
                {{ preset.name }}
              </button>
            </div>
          </div>

          <div class="zalo-vars-box">
            <span class="zalo-mini-label">Bấm để chèn biến vào vị trí con trỏ:</span>
            <div class="zalo-var-chips">
              <button
                v-for="v in ZALO_BOT_VARIABLES"
                :key="v.key"
                type="button"
                class="zalo-var-chip"
                :title="`Ví dụ: ${v.sample}`"
                @click="insertVariable(v.key)"
              >
                <code>{{ v.key }}</code>
                <span>{{ v.label }}</span>
              </button>
            </div>
          </div>

          <div class="field" style="margin-bottom: 14px">
            <label>Nội dung mẫu tin nhắn Bot Zalo</label>
            <textarea
              ref="templateTextareaRef"
              v-model="cfg.template"
              rows="11"
              class="zalo-template-textarea"
              placeholder="Nhập mẫu tin nhắn thông báo..."
            ></textarea>
          </div>

          <!-- Trigger & Format Checkboxes -->
          <div class="zalo-options-grid">
            <label class="zalo-opt-check">
              <input v-model="cfg.notifyOnModal" type="checkbox" />
              <div>
                <strong>Popup Tư vấn / Báo giá / Phong thủy</strong>
                <small>Gửi thông báo khi khách đăng ký từ nút Nhận tư vấn trên toàn trang.</small>
              </div>
            </label>
            <label class="zalo-opt-check">
              <input v-model="cfg.notifyOnContactPage" type="checkbox" />
              <div>
                <strong>Form trang Liên hệ (/lien-he)</strong>
                <small>Gửi thông báo khi khách gửi form liên hệ trực tiếp.</small>
              </div>
            </label>
            <label class="zalo-opt-check">
              <input v-model="cfg.omitEmptyLines" type="checkbox" />
              <div>
                <strong>Tự động ẩn các dòng trống</strong>
                <small>Nếu khách không điền Email hoặc Ngân sách, tự bỏ dòng đó cho tin nhắn gọn đẹp.</small>
              </div>
            </label>
            <label class="zalo-opt-check">
              <input v-model="cfg.includeFullUrl" type="checkbox" />
              <div>
                <strong>Kèm đường dẫn đầy đủ (Full URL)</strong>
                <small>Hiển thị link đầy đủ thay vì chỉ đường dẫn ngắn của trang khách đăng ký.</small>
              </div>
            </label>
          </div>
        </div>

        <!-- Right: Live Zalo Chat Preview & Test Dispatch -->
        <div class="zalo-preview-col">
          <div class="zalo-phone-frame">
            <div class="zalo-phone-header">
              <span class="zalo-phone-av"><Bot :size="16" /></span>
              <div>
                <strong>{{ botInfo?.display_name || cfg.botDisplayName || 'Bot PH47 noti' }}</strong>
                <small>Zalo Bot · Xem trước mẫu thực tế</small>
              </div>
            </div>

            <div class="zalo-phone-body">
              <div class="zalo-bubble">
                <pre class="zalo-bubble-text">{{ previewText }}</pre>
                <span class="zalo-bubble-time">Vừa xong · Đã nhận</span>
              </div>
            </div>

            <div class="zalo-phone-footer">
              <button
                type="button"
                class="btn btn--primary"
                style="width: 100%"
                :disabled="testingAll || !activeRecipientsCount"
                @click="handleSendTestAll"
              >
                <Send :size="15" />
                {{
                  testingAll
                    ? 'Đang gửi tin nhắn thử nghiệm...'
                    : `Gửi thử tới ${activeRecipientsCount} người nhận đang bật`
                }}
              </button>
              <small v-if="!activeRecipientsCount" class="zalo-test-hint">
                Thêm và bật ít nhất 1 Chat ID ở mục trên để gửi thử nghiệm thực tế.
              </small>
            </div>
          </div>

          <!-- Delivery Results Report -->
          <div v-if="testReport" class="zalo-test-report" :class="testReport.ok ? 'is-ok' : 'is-err'">
            <div class="zalo-test-report__head">
              <CheckCircle2 v-if="testReport.ok" :size="16" />
              <AlertCircle v-else :size="16" />
              <strong>
                {{
                  testReport.ok
                    ? `Đã gửi thành công ${testReport.sentCount}/${(testReport.results || []).length} người nhận`
                    : testReport.error || 'Gửi thử nghiệm thất bại'
                }}
              </strong>
            </div>
            <ul v-if="testReport.results?.length" class="zalo-report-list">
              <li v-for="r in testReport.results" :key="r.chatId">
                <span>{{ r.name }} (<code>{{ r.chatId.slice(0, 12) }}{{ r.chatId.length > 12 ? '…' : '' }}</code>)</span>
                <strong :class="r.ok ? 'txt-ok' : 'txt-err'">
                  {{ r.ok ? 'Đã gửi ✓' : r.error || 'Thất bại' }}
                </strong>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import {
  Bot,
  Save,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  Copy,
  Radio,
  Users,
  User,
  Plus,
  Send,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-vue-next'
import {
  ZALO_BOT_VARIABLES,
  ZALO_BOT_PRESETS,
  normalizeZaloBotConfig,
  buildSampleLead,
  renderZaloLeadMessage,
} from '../../shared/zaloBot.js'
import { checkZaloBotStatus, scanZaloBotUpdates, sendZaloBotTest } from '../services/zaloBotService.js'

const props = defineProps({
  settings: { type: Object, required: true },
  saving: { type: Boolean, default: false },
  hasChanges: { type: Boolean, default: false },
})

const emit = defineEmits(['save', 'notify'])

// Ensure reactive settings.zaloBot object is always initialized cleanly
if (!props.settings.zaloBot || typeof props.settings.zaloBot !== 'object') {
  props.settings.zaloBot = normalizeZaloBotConfig(null)
}
const cfg = computed(() => {
  if (!props.settings.zaloBot) {
    props.settings.zaloBot = normalizeZaloBotConfig(null)
  }
  if (!Array.isArray(props.settings.zaloBot.recipients)) {
    props.settings.zaloBot.recipients = []
  }
  return props.settings.zaloBot
})

const checkingStatus = ref(false)
const serverConfigured = ref(false)
const botInfo = ref(null)
const statusError = ref('')
const tempToken = ref('')

const scanning = ref(false)
const scannedChats = ref([])
const scannedNotice = ref(null)

const testingAll = ref(false)
const testingChatId = ref('')
const testReport = ref(null)

const templateTextareaRef = ref(null)

const manualForm = reactive({
  chatId: '',
  name: '',
  chatType: 'PRIVATE',
})

const activeRecipientsCount = computed(
  () => (cfg.value.recipients || []).filter((r) => r.enabled !== false && String(r.chatId || '').trim()).length,
)

const statusToneClass = computed(() => {
  if (checkingStatus.value) return 'is-loading'
  if (botInfo.value && serverConfigured.value) return 'is-connected'
  if (botInfo.value) return 'is-temp'
  return 'is-warn'
})

const liveOrigin = computed(() => {
  const fromSetting = String(props.settings?.siteOrigin || '').trim()
  if (/^https?:\/\//i.test(fromSetting)) return fromSetting.replace(/\/+$/, '')
  if (typeof window !== 'undefined') return window.location.origin
  return 'https://ph47design.vn'
})

const previewText = computed(() => {
  const sample = buildSampleLead(props.settings?.brandName || 'PH_47 DESIGN')
  return renderZaloLeadMessage(cfg.value, sample, props.settings, liveOrigin.value)
})

function hasRecipient(chatId) {
  const clean = String(chatId || '').trim()
  return (cfg.value.recipients || []).some((r) => String(r.chatId || '').trim() === clean)
}

async function copyText(text, label = 'nội dung') {
  try {
    await navigator.clipboard.writeText(String(text || ''))
    emit('notify', `Đã sao chép ${label}!`)
  } catch {
    emit('notify', 'Không thể tự động sao chép, vui lòng bôi đen để copy.', 'err')
  }
}

async function handleCheckStatus() {
  checkingStatus.value = true
  statusError.value = ''
  try {
    const res = await checkZaloBotStatus(tempToken.value)
    serverConfigured.value = Boolean(res.configured)
    if (res.ok && res.botInfo) {
      botInfo.value = res.botInfo
      if (res.botInfo.display_name && !cfg.value.botDisplayName) {
        cfg.value.botDisplayName = res.botInfo.display_name
      }
      if (tempToken.value && !res.configured) {
        emit('notify', `Token test hợp lệ: ${res.botInfo.display_name} — nhớ thêm vào Cloudflare Secret!`)
      }
    } else {
      botInfo.value = null
      statusError.value = res.error || 'Chưa kết nối được Bot Zalo.'
    }
  } catch (err) {
    botInfo.value = null
    statusError.value = err?.message || 'Lỗi kiểm tra trạng thái Bot.'
  } finally {
    checkingStatus.value = false
  }
}

async function handleScanUpdates() {
  scanning.value = true
  scannedNotice.value = null
  try {
    const res = await scanZaloBotUpdates(tempToken.value)
    if (!res.ok && !res.chats?.length) {
      scannedNotice.value = {
        type: 'err',
        text: res.error || 'Không quét được tin nhắn từ Zalo Bot.',
      }
      return
    }
    if (res.chats?.length) {
      // Merge newly discovered chats into scannedChats without wiping earlier ones in this session
      const existingMap = new Map(scannedChats.value.map((c) => [c.chatId, c]))
      for (const ch of res.chats) existingMap.set(ch.chatId, ch)
      scannedChats.value = Array.from(existingMap.values()).sort((a, b) => (b.date || 0) - (a.date || 0))
      scannedNotice.value = {
        type: 'ok',
        text: `Đã quét thành công ${res.chats.length} cuộc trò chuyện mới! Chọn "+ Thêm người nhận" bên dưới.`,
      }
    } else {
      scannedNotice.value = {
        type: 'info',
        text: 'Chưa có tin nhắn mới gửi tới Bot. Hãy mở Zalo, gửi 1 tin bất kỳ (VD: "hi") vào Bot hoặc Nhóm có Bot rồi bấm Quét lại ngay nhé!',
      }
    }
  } catch (err) {
    scannedNotice.value = { type: 'err', text: err?.message || 'Lỗi quét tin nhắn Zalo.' }
  } finally {
    scanning.value = false
  }
}

function addRecipientFromScan(chat) {
  if (!chat?.chatId || hasRecipient(chat.chatId)) return
  cfg.value.recipients.push({
    id: `zr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    chatId: chat.chatId,
    name: chat.name || 'Người nhận Zalo',
    chatType: chat.chatType === 'GROUP' ? 'GROUP' : 'PRIVATE',
    enabled: true,
  })
  emit('notify', `Đã thêm "${chat.name}" — nhớ bấm "Lưu cấu hình Bot" để lưu lại!`)
}

function addManualRecipient() {
  const id = manualForm.chatId.trim()
  if (!id) return
  if (hasRecipient(id)) {
    emit('notify', 'Chat ID này đã có trong danh sách người nhận.', 'err')
    return
  }
  cfg.value.recipients.push({
    id: `zr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    chatId: id,
    name: manualForm.name.trim() || (manualForm.chatType === 'GROUP' ? 'Nhóm Zalo PH_47' : 'Người nhận Zalo'),
    chatType: manualForm.chatType === 'GROUP' ? 'GROUP' : 'PRIVATE',
    enabled: true,
  })
  manualForm.chatId = ''
  manualForm.name = ''
  emit('notify', 'Đã thêm Chat ID vào danh sách — nhớ bấm "Lưu cấu hình Bot"!')
}

function removeRecipient(idx) {
  cfg.value.recipients.splice(idx, 1)
}

function applyPreset(preset) {
  cfg.value.template = preset.template
}

async function insertVariable(varKey) {
  const el = templateTextareaRef.value
  const current = String(cfg.value.template || '')
  if (!el) {
    cfg.value.template = `${current}${current.endsWith(' ') || !current ? '' : ' '}${varKey}`
    return
  }
  const start = el.selectionStart ?? current.length
  const end = el.selectionEnd ?? current.length
  cfg.value.template = `${current.slice(0, start)}${varKey}${current.slice(end)}`
  await nextTick()
  el.focus()
  const nextPos = start + varKey.length
  el.setSelectionRange(nextPos, nextPos)
}

async function handleSendTestSingle(rcp) {
  testingChatId.value = rcp.chatId
  testReport.value = null
  try {
    const res = await sendZaloBotTest({
      config: cfg.value,
      chatId: rcp.chatId,
      name: rcp.name,
      chatType: rcp.chatType,
      tempToken: tempToken.value,
    })
    testReport.value = res
    if (res.ok) {
      emit('notify', `Đã gửi tin nhắn test thành công tới "${rcp.name}"!`)
    } else {
      emit('notify', res.results?.[0]?.error || res.error || 'Gửi test thất bại.', 'err')
    }
  } catch (err) {
    testReport.value = { ok: false, error: err?.message || 'Lỗi gửi tin nhắn thử nghiệm.' }
    emit('notify', testReport.value.error, 'err')
  } finally {
    testingChatId.value = ''
  }
}

async function handleSendTestAll() {
  testingAll.value = true
  testReport.value = null
  try {
    const res = await sendZaloBotTest({
      config: cfg.value,
      tempToken: tempToken.value,
    })
    testReport.value = res
    if (res.ok) {
      emit('notify', `Đã gửi tin nhắn thử nghiệm tới ${res.sentCount} người nhận Zalo!`)
    } else {
      emit('notify', res.error || 'Gửi thử nghiệm chưa thành công.', 'err')
    }
  } catch (err) {
    testReport.value = { ok: false, error: err?.message || 'Lỗi gửi thử nghiệm.' }
    emit('notify', testReport.value.error, 'err')
  } finally {
    testingAll.value = false
  }
}

onMounted(() => {
  handleCheckStatus()
})
</script>

<style scoped>
.zalo-panel {
  display: grid;
  gap: 20px;
}

.editor-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 24px 26px;
  box-shadow: var(--shadow-sm);
}

.editor-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border);
}

.zalo-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.zalo-title-row h2 {
  margin: 0;
  font-size: 1.55rem;
}

.zalo-brand-pill {
  padding: 3px 10px;
  border-radius: 999px;
  background: #0068ff;
  color: #fff;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.1em;
}

.zalo-sub {
  margin: 6px 0 0;
  font-size: 0.86rem;
  color: var(--ink-muted);
}

.zalo-head-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.zalo-master-switch {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--ink-muted);
  cursor: pointer;
  user-select: none;
  transition: all 0.2s;
}

.zalo-master-switch.is-on {
  border-color: rgba(31, 122, 74, 0.45);
  background: rgba(31, 122, 74, 0.1);
  color: #166534;
}

.zalo-master-switch input {
  display: none;
}

.zalo-switch-track {
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: #bbb4a8;
  position: relative;
  transition: background 0.2s;
  flex-shrink: 0;
}

.zalo-master-switch.is-on .zalo-switch-track {
  background: #1f7a4a;
}

.zalo-switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.22);
  transition: transform 0.2s;
}

.zalo-master-switch.is-on .zalo-switch-thumb {
  transform: translateX(16px);
}

/* Bot Status Card */
.zalo-status-card {
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-left: 4px solid var(--bronze);
  border-radius: var(--radius-md);
  padding: 18px 20px;
  display: grid;
  gap: 14px;
}

.zalo-status-card.is-connected {
  border-left-color: #1f7a4a;
}

.zalo-status-card.is-warn {
  border-left-color: #c27803;
}

.zalo-status-main {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.zalo-avatar {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: linear-gradient(135deg, #0068ff 0%, #0052cc 100%);
  color: #fff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.zalo-status-info {
  flex: 1;
  min-width: 220px;
}

.zalo-status-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.zalo-status-top strong {
  font-size: 1rem;
  color: var(--navy);
}

.zalo-acct {
  font-size: 0.78rem;
  color: var(--ink-subtle);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.zalo-status-meta {
  margin: 0;
  font-size: 0.82rem;
  color: var(--ink-muted);
}

.zalo-status-meta code {
  background: var(--bg-surface);
  padding: 1px 6px;
  border-radius: 4px;
  border: 1px solid var(--border);
}

.zalo-status-btns {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.zalo-secret-guide {
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  background: rgba(184, 142, 92, 0.12);
  border: 1px solid var(--border-bronze);
  font-size: 0.84rem;
  color: var(--navy);
}

.zalo-secret-guide__head {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  color: var(--taupe);
}

.zalo-secret-guide ol {
  margin: 0 0 12px 18px;
  padding: 0;
  line-height: 1.65;
}

.zalo-code-copy {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 4px;
  background: var(--navy);
  color: var(--bronze-bright);
  font-weight: 700;
  cursor: pointer;
}

.zalo-temp-token-row label {
  display: block;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--ink-muted);
  margin-bottom: 6px;
}

.zalo-invite-row {
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.zalo-inline-input {
  display: flex;
  gap: 8px;
  align-items: center;
}

.zalo-inline-input input {
  flex: 1;
  min-width: 0;
}

/* Recipients & Scanner */
.sub-head-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.sub-head-row h3 {
  margin: 0;
  font-size: 1.25rem;
}

.zalo-guide-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.zalo-step-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 11px 13px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
  font-size: 0.8rem;
  line-height: 1.5;
  color: var(--ink-muted);
}

.zalo-step-num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--navy);
  color: var(--bronze-bright);
  font-size: 0.72rem;
  font-weight: 800;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.zalo-scan-notice {
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  font-size: 0.84rem;
  font-weight: 600;
  margin-bottom: 12px;
}

.zalo-scan-notice.is-ok {
  background: rgba(31, 122, 74, 0.12);
  color: #166534;
}

.zalo-scan-notice.is-info {
  background: rgba(0, 104, 255, 0.08);
  color: #0b4db8;
}

.zalo-scan-notice.is-err {
  background: rgba(159, 45, 45, 0.1);
  color: #9f2d2d;
}

.zalo-scanned-list {
  border: 1px solid rgba(0, 104, 255, 0.25);
  background: rgba(0, 104, 255, 0.04);
  border-radius: var(--radius-sm);
  padding: 12px 14px;
  margin-bottom: 16px;
  display: grid;
  gap: 10px;
}

.zalo-scanned-head {
  font-size: 0.82rem;
  color: var(--navy);
}

.zalo-scanned-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 12px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.zalo-scanned-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.zalo-scanned-info small {
  display: block;
  margin-top: 3px;
  font-size: 0.78rem;
  color: var(--ink-subtle);
}

.zalo-type-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  flex-shrink: 0;
}

.zalo-type-tag.is-private {
  background: rgba(0, 104, 255, 0.12);
  color: #0052cc;
}

.zalo-type-tag.is-group {
  background: rgba(184, 142, 92, 0.2);
  color: var(--taupe);
}

.zalo-chatid-code {
  font-size: 0.76rem;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  color: var(--ink-muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.zalo-manual-add {
  display: grid;
  grid-template-columns: 1.2fr 1.2fr 0.8fr auto;
  gap: 12px;
  align-items: end;
  padding: 14px 16px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  margin-bottom: 16px;
}

.zalo-manual-btn-wrap {
  display: flex;
}

.zalo-recipients-list {
  display: grid;
  gap: 10px;
}

.zalo-rcp-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.zalo-rcp-row.is-off {
  opacity: 0.62;
}

.zalo-rcp-main {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  flex: 1;
  min-width: 220px;
}

.zalo-rcp-name-input {
  max-width: 240px;
  height: 36px;
  padding: 0 10px;
  font-size: 0.86rem;
  font-weight: 600;
}

.zalo-rcp-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.toggle-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--navy);
  cursor: pointer;
}

.mini-ctrl {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.mini-ctrl--danger {
  color: #9f2d2d;
  border-color: rgba(159, 45, 45, 0.25);
}

.mini-ctrl--danger:hover {
  background: rgba(159, 45, 45, 0.08);
}

.zalo-empty-rcp {
  padding: 18px;
  text-align: center;
  border-radius: var(--radius-sm);
  border: 1px dashed var(--border-bronze);
  background: var(--bg-cream);
  font-size: 0.86rem;
  color: var(--ink-muted);
}

/* Template + Live Preview Grid */
.zalo-char-badge {
  padding: 4px 11px;
  border-radius: 999px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--ink-muted);
}

.zalo-char-badge.is-over {
  background: rgba(159, 45, 45, 0.12);
  color: #9f2d2d;
  border-color: rgba(159, 45, 45, 0.35);
}

.zalo-template-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(300px, 0.85fr);
  gap: 22px;
  align-items: start;
}

.zalo-mini-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-subtle);
  margin-bottom: 8px;
}

.zalo-presets-row {
  margin-bottom: 14px;
}

.zalo-preset-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.zalo-preset-btn {
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s;
}

.zalo-preset-btn:hover,
.zalo-preset-btn.is-active {
  background: var(--navy);
  color: var(--bg-cream);
  border-color: var(--navy);
}

.zalo-vars-box {
  margin-bottom: 14px;
  padding: 12px 14px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.zalo-var-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.zalo-var-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  cursor: pointer;
  font-size: 0.74rem;
  color: var(--ink-muted);
  transition: all 0.16s;
}

.zalo-var-chip:hover {
  border-color: var(--bronze);
  color: var(--navy);
  transform: translateY(-1px);
}

.zalo-var-chip code {
  font-size: 0.72rem;
  font-weight: 700;
  color: #0052cc;
}

.zalo-template-textarea {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.85rem;
  line-height: 1.62;
  white-space: pre-wrap;
}

.zalo-options-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.zalo-opt-check {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
  cursor: pointer;
}

.zalo-opt-check input {
  width: auto;
  margin-top: 3px;
}

.zalo-opt-check strong {
  display: block;
  font-size: 0.82rem;
  color: var(--navy);
}

.zalo-opt-check small {
  display: block;
  font-size: 0.74rem;
  color: var(--ink-subtle);
  line-height: 1.4;
}

/* Realistic Zalo Phone Chat Preview */
.zalo-phone-frame {
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  overflow: hidden;
  background: #e5eefb;
  box-shadow: var(--shadow-sm);
}

.zalo-phone-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
  background: linear-gradient(135deg, #0068ff 0%, #0052cc 100%);
  color: #fff;
}

.zalo-phone-av {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.zalo-phone-header strong {
  display: block;
  font-size: 0.9rem;
  line-height: 1.2;
}

.zalo-phone-header small {
  font-size: 0.72rem;
  opacity: 0.86;
}

.zalo-phone-body {
  padding: 16px 14px;
  min-height: 220px;
}

.zalo-bubble {
  background: #ffffff;
  border-radius: 12px;
  border-top-left-radius: 4px;
  padding: 13px 14px;
  box-shadow: 0 2px 10px rgba(0, 50, 120, 0.08);
  color: #1a2433;
}

.zalo-bubble-text {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 0.82rem;
  line-height: 1.58;
  white-space: pre-wrap;
  word-break: break-word;
  color: #1a2433;
}

.zalo-bubble-time {
  display: block;
  margin-top: 8px;
  font-size: 0.68rem;
  color: #7c8aa0;
  text-align: right;
}

.zalo-phone-footer {
  padding: 12px 14px 14px;
  background: var(--bg-surface);
  border-top: 1px solid var(--border);
}

.zalo-test-hint {
  display: block;
  margin-top: 7px;
  text-align: center;
  font-size: 0.74rem;
  color: var(--ink-subtle);
}

.zalo-test-report {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  font-size: 0.82rem;
}

.zalo-test-report.is-ok {
  background: rgba(31, 122, 74, 0.1);
  border-color: rgba(31, 122, 74, 0.35);
  color: #166534;
}

.zalo-test-report.is-err {
  background: rgba(159, 45, 45, 0.09);
  border-color: rgba(159, 45, 45, 0.3);
  color: #9f2d2d;
}

.zalo-test-report__head {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 6px;
}

.zalo-report-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 4px;
}

.zalo-report-list li {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.78rem;
}

.txt-ok {
  color: #166534;
}

.txt-err {
  color: #9f2d2d;
}

.is-spin {
  animation: zaloSpin 1s linear infinite;
}

@keyframes zaloSpin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1080px) {
  .zalo-template-grid,
  .zalo-guide-steps,
  .zalo-manual-add {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .editor-card {
    padding: 18px 16px;
  }
  .zalo-options-grid {
    grid-template-columns: 1fr;
  }
  .zalo-inline-input {
    flex-wrap: wrap;
  }
  .zalo-rcp-name-input {
    max-width: 100%;
    width: 100%;
  }
}
</style>
