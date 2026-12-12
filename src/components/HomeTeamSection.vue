<template>
  <section
    v-if="members.length"
    data-section-id="team"
    class="section home-team-sec"
    :class="`is-surface-${surface}`"
  >
    <div class="container">
      <div class="section-head" v-reveal>
        <div>
          <span class="eyebrow" :data-cms-field="cmsPrefix ? `${cmsPrefix}.teamEyebrow` : undefined">
            {{ eyebrow || 'HỒ SƠ NHÂN SỰ & ĐỘI NGŨ KIẾN TRÚC SƯ' }}
          </span>
          <h2 class="section-title" :data-cms-field="cmsPrefix ? `${cmsPrefix}.teamTitle` : undefined">
            {{ title || 'Đội ngũ trực tiếp đứng sau từng bản vẽ & công trình' }}
          </h2>
          <p v-if="desc" class="section-desc" :data-cms-field="cmsPrefix ? `${cmsPrefix}.teamDesc` : undefined">
            {{ desc }}
          </p>
        </div>
        <RouterLink v-if="showStudioLink" :to="lp('/gioi-thieu')" class="btn btn--outline">
          Xem hồ sơ Studio <ArrowUpRight :size="16" />
        </RouterLink>
      </div>

      <!-- ================= PART 1: LEAD ARCHITECT EDITORIAL DOSSIER (2-Column Magazine Profile) ================= -->
      <article v-if="leadMember" class="lead-profile" v-reveal="70">
        <!-- Left: Vertical 3:4 Architectural Portrait Frame -->
        <div class="lead-portrait-col">
          <div class="lead-portrait-frame">
            <img
              v-if="leadMember.avatar"
              :src="toCardThumbUrl(leadMember.avatar, 760)"
              :alt="leadMember.name"
              :style="buildImageFrameStyle(leadMember.avatarFocal, { fallbackPos: '50% 18%' })"
              loading="lazy"
              decoding="async"
            />
            <div v-else class="lead-portrait-monogram">
              <span class="lead-mono-index">01 · PROFILE</span>
              <span class="lead-mono-initials">{{ getInitials(leadMember.name) }}</span>
              <span class="lead-mono-brand">{{ store.settings.brandName }}</span>
            </div>

            <div class="lead-portrait-stamp">
              <span>01</span>
              <strong>{{ leadMember.experience || 'KTS CHỦ TRÌ' }}</strong>
            </div>
          </div>
        </div>

        <!-- Right: Structured Architectural CV / Dossier Sheet -->
        <div class="lead-dossier-col">
          <div class="lead-dossier-head">
            <span v-if="leadMember.role" class="lead-role-pill">{{ leadMember.role }}</span>
            <h3 class="lead-name">{{ leadMember.name }}</h3>
          </div>

          <blockquote v-if="leadMember.quote" class="lead-quote">
            “{{ leadMember.quote }}”
          </blockquote>

          <!-- Structured Dossier Specs Ledger (No product card boxes — refined architectural hairlines) -->
          <div v-if="leadSpecs.length" class="lead-specs-ledger">
            <div v-for="(sp, sIdx) in leadSpecs" :key="sIdx" class="lead-spec-item">
              <span class="lead-spec-lbl">
                <component :is="sp.icon" :size="13" />
                {{ sp.label }}
              </span>
              <strong>{{ sp.value }}</strong>
            </div>
          </div>

          <p v-if="leadMember.bio" class="lead-bio">{{ leadMember.bio }}</p>

          <div class="lead-actions">
            <button type="button" class="btn btn--primary" @click="onConsultMember(leadMember)">
              <MessageSquareText :size="15" />
              <span>Đặt lịch trao đổi 1-1 cùng KTS</span>
            </button>
            <a
              v-if="primaryZaloUrl"
              :href="primaryZaloUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--outline lead-zalo-btn"
              @click="trackEvent('click_zalo', { source: 'team_lead_profile' })"
            >
              <SocialPlatformIcon platform="zalo" :size="15" />
              <span>Nhắn Zalo trực tiếp</span>
            </a>
            <a
              v-if="leadMember.profileUrl && /^https?:\/\//i.test(leadMember.profileUrl)"
              :href="leadMember.profileUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="lead-ext-link"
            >
              Xem hồ sơ cá nhân <ArrowUpRight :size="14" />
            </a>
          </div>
        </div>
      </article>

      <!-- ================= PART 2: ASSOCIATE / DEPARTMENT HORIZONTAL PROFILE STRIPS ================= -->
      <div v-if="otherMembers.length" class="assoc-profiles-wrap">
        <div class="assoc-divider-head">
          <span>CỘNG SỰ &amp; BỘ PHẬN CHUYÊN MÔN</span>
        </div>

        <div class="assoc-grid" :class="{ 'is-single': otherMembers.length === 1 }">
          <article
            v-for="(member, idx) in otherMembers"
            :key="member.id || idx"
            class="assoc-row"
            v-reveal="(idx % 2) * 80"
          >
            <div class="assoc-avatar-wrap">
              <div class="assoc-avatar">
                <img
                  v-if="member.avatar"
                  :src="toCardThumbUrl(member.avatar, 280)"
                  :alt="member.name"
                  :style="buildImageFrameStyle(member.avatarFocal, { fallbackPos: '50% 20%' })"
                  loading="lazy"
                  decoding="async"
                />
                <span v-else class="assoc-initials">{{ getInitials(member.name) }}</span>
              </div>
              <span class="assoc-idx">{{ String(idx + 2).padStart(2, '0') }}</span>
            </div>

            <div class="assoc-body">
              <div class="assoc-title-row">
                <div>
                  <span v-if="member.role" class="assoc-role">{{ member.role }}</span>
                  <h4>{{ member.name }}</h4>
                </div>
                <span v-if="member.experience" class="assoc-exp-tag">{{ member.experience }}</span>
              </div>

              <div v-if="member.license || member.education || member.projectsCount" class="assoc-tags">
                <span v-if="member.license" class="assoc-tag is-license">
                  <Award :size="12" /> {{ member.license }}
                </span>
                <span v-if="member.education" class="assoc-tag">
                  <GraduationCap :size="12" /> {{ member.education }}
                </span>
                <span v-if="member.projectsCount" class="assoc-tag">
                  <Briefcase :size="12" /> {{ member.projectsCount }}
                </span>
              </div>

              <p v-if="member.bio" class="assoc-bio">{{ member.bio }}</p>

              <div class="assoc-foot">
                <button type="button" class="assoc-link-btn" @click="onConsultMember(member)">
                  Trao đổi cùng bộ phận <ArrowRight :size="13" />
                </button>
                <a
                  v-if="member.profileUrl && /^https?:\/\//i.test(member.profileUrl)"
                  :href="member.profileUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="assoc-ext-link"
                >
                  Hồ sơ <ArrowUpRight :size="13" />
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import {
  Award,
  Briefcase,
  GraduationCap,
  Clock,
  ArrowUpRight,
  ArrowRight,
  MessageSquareText,
} from 'lucide-vue-next'
import SocialPlatformIcon from './SocialPlatformIcon.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { useI18n } from '../composables/useI18n.js'
import { normalizeTeamMembers } from '../../shared/siteDefaults.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { buildImageFrameStyle } from '../../shared/imageFraming.js'
import { trackEvent, getPrimaryZaloUrl } from '../utils/tracking.js'

defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  showStudioLink: { type: Boolean, default: true },
  surface: { type: String, default: 'cream' }, // 'cream' | 'sand'
  cmsPrefix: { type: String, default: 'home' },
})

const store = useSiteStore()
const { lp } = useI18n()

const primaryZaloUrl = computed(() => getPrimaryZaloUrl(store.settings))

const members = computed(() =>
  normalizeTeamMembers(
    store.settings.teamMembers,
    Boolean(store.settings.teamMembersManaged),
  ).filter((m) => m.enabled !== false && m.name),
)

const leadMember = computed(() => members.value[0] || null)
const otherMembers = computed(() => members.value.slice(1))

const leadSpecs = computed(() => {
  const m = leadMember.value
  if (!m) return []
  const list = []
  if (m.experience) list.push({ label: 'Kinh nghiệm', value: m.experience, icon: Clock })
  if (m.license) list.push({ label: 'Chuyên môn / Chứng chỉ', value: m.license, icon: Award })
  if (m.projectsCount) list.push({ label: 'Dấu ấn thực tế', value: m.projectsCount, icon: Briefcase })
  else if (m.education) list.push({ label: 'Đào tạo', value: m.education, icon: GraduationCap })
  if (m.education && m.projectsCount) {
    list.push({ label: 'Đào tạo / Nền tảng', value: m.education, icon: GraduationCap })
  }
  return list.slice(0, 4)
})

function getInitials(name = '') {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!parts.length) return 'PH'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function onConsultMember(member) {
  trackEvent('open_consult_modal', { source: 'team_profile', member: member.name })
  openConsultation(`Đặt lịch trao đổi trực tiếp cùng ${member.name}`)
}
</script>

<style scoped>
.home-team-sec {
  position: relative;
  z-index: 1;
}

.home-team-sec.is-surface-cream {
  background: var(--sec-cream-bg);
}

.home-team-sec.is-surface-sand {
  background: color-mix(in srgb, var(--bg-greige) 56%, var(--bg-cream));
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

/* ==================== PART 1: LEAD ARCHITECT EDITORIAL PROFILE ==================== */
.lead-profile {
  display: grid;
  grid-template-columns: minmax(250px, 340px) minmax(0, 1fr);
  gap: clamp(26px, 4vw, 52px);
  align-items: center;
  padding: clamp(24px, 3.2vw, 38px);
  border-radius: var(--radius-lg);
  background: var(--card-bg);
  border: 1px solid var(--border-bronze);
  box-shadow: var(--shadow-md);
}

.lead-portrait-frame {
  position: relative;
  aspect-ratio: 3 / 4;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: linear-gradient(145deg, var(--band-dark) 0%, var(--band-deep) 100%);
  border: 1px solid var(--border-bronze);
  box-shadow: 0 18px 40px rgba(13, 22, 34, 0.16);
}

.lead-portrait-frame::after {
  content: '';
  position: absolute;
  inset: 10px;
  border: 1px solid rgba(229, 201, 159, 0.28);
  border-radius: calc(var(--radius-md) - 4px);
  pointer-events: none;
}

.lead-portrait-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.lead-portrait-monogram {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 24px;
  background:
    radial-gradient(circle at 30% 22%, rgba(184, 142, 92, 0.22) 0%, transparent 56%),
    linear-gradient(155deg, var(--band-dark) 0%, var(--band-deep) 100%);
}

.lead-mono-index {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.24em;
  color: var(--bronze-light);
}

.lead-mono-initials {
  width: 104px;
  height: 104px;
  border-radius: 50%;
  border: 1.5px solid var(--border-bronze);
  background: rgba(255, 255, 255, 0.04);
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 2.3rem;
  font-weight: 500;
  color: var(--bronze-bright);
  letter-spacing: 0.04em;
}

.lead-mono-brand {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  color: var(--ink-on-dark-muted);
  text-transform: uppercase;
}

.lead-portrait-stamp {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 16px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 13px;
  border-radius: 10px;
  background: rgba(13, 22, 34, 0.86);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(212, 176, 130, 0.36);
  color: var(--ink-on-dark);
}

.lead-portrait-stamp span {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  color: var(--bronze-bright);
}

.lead-portrait-stamp strong {
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.lead-dossier-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.lead-role-pill {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--taupe);
  margin-bottom: 6px;
}

.lead-name {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.7rem, 2.8vw, 2.4rem);
  font-weight: 500;
  line-height: 1.18;
  color: var(--navy);
}

.lead-quote {
  margin: 0;
  padding: 4px 0 4px 18px;
  border-left: 2px solid var(--bronze);
  font-family: var(--font-display);
  font-style: italic;
  font-size: clamp(1.02rem, 1.4vw, 1.18rem);
  line-height: 1.56;
  color: var(--navy);
}

.lead-specs-ledger {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 14px 20px;
  padding: 16px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.lead-spec-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lead-spec-lbl {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-subtle);
}

.lead-spec-lbl svg {
  color: var(--bronze);
}

.lead-spec-item strong {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--navy);
  line-height: 1.38;
}

.lead-bio {
  margin: 0;
  font-size: 0.93rem;
  line-height: 1.72;
  color: var(--ink-muted);
}

.lead-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 4px;
}

.lead-zalo-btn {
  border-color: rgba(0, 104, 255, 0.35);
  color: #0057d9;
}

.lead-ext-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--taupe);
  text-decoration: none;
  margin-left: 4px;
}

/* ==================== PART 2: ASSOCIATE HORIZONTAL PROFILE STRIPS ==================== */
.assoc-profiles-wrap {
  margin-top: 28px;
}

.assoc-divider-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}

.assoc-divider-head span {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--bronze);
  white-space: nowrap;
}

.assoc-divider-head::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}

.assoc-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.assoc-grid.is-single {
  grid-template-columns: 1fr;
}

.assoc-row {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  padding: 22px 22px;
  border-radius: var(--radius-md);
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-left: 3px solid var(--bronze);
  box-shadow: var(--shadow-sm);
  transition: border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease;
}

.assoc-row:hover {
  border-color: var(--border-bronze);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.assoc-avatar-wrap {
  position: relative;
  flex-shrink: 0;
}

.assoc-avatar {
  width: 78px;
  height: 78px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid var(--border-bronze);
  background: linear-gradient(135deg, var(--band-dark) 0%, var(--band-deep) 100%);
  display: grid;
  place-items: center;
}

.assoc-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.assoc-initials {
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 500;
  color: var(--bronze-bright);
}

.assoc-idx {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--band-dark);
  color: var(--bronze-bright);
  border: 1.5px solid var(--bg-cream);
  font-size: 0.64rem;
  font-weight: 800;
  display: grid;
  place-items: center;
}

.assoc-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.assoc-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.assoc-role {
  display: block;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--taupe);
  margin-bottom: 2px;
}

.assoc-title-row h4 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 500;
  color: var(--navy);
}

.assoc-exp-tag {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--navy);
  white-space: nowrap;
}

.assoc-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.assoc-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 6px;
  background: rgba(184, 142, 92, 0.1);
  color: var(--ink-muted);
  font-size: 0.74rem;
  font-weight: 600;
}

.assoc-tag.is-license {
  background: rgba(22, 101, 52, 0.08);
  color: #166534;
}

.assoc-bio {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.62;
  color: var(--ink-muted);
}

.assoc-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 6px;
}

.assoc-link-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--navy);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: color 0.2s;
}

.assoc-link-btn:hover {
  color: var(--taupe);
}

.assoc-ext-link {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--taupe);
  text-decoration: none;
}

@media (max-width: 960px) {
  .lead-profile {
    grid-template-columns: 1fr;
    padding: 22px 20px;
  }
  .lead-portrait-frame {
    max-width: 300px;
    width: 100%;
    margin: 0 auto;
  }
  .assoc-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .assoc-row {
    flex-direction: column;
    gap: 14px;
    padding: 18px 16px;
  }
  .assoc-avatar {
    width: 66px;
    height: 66px;
  }
  .lead-actions .btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
