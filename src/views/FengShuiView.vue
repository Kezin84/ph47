<template>
  <div class="fs-page">
    <!-- Dark Architectural Contrast Banner -->
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb" v-reveal="{ delay: 20, y: 10 }">
          <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
          <span class="sep">›</span>
          <span>{{ t('navFengShui') }}</span>
        </nav>
        <span class="eyebrow" data-cms-field="fengShuiPage.eyebrow" v-reveal="{ delay: 70, y: 12 }">
          {{ pg.eyebrow }}
        </span>
        <h1 data-cms-field="fengShuiPage.title" v-reveal="{ delay: 130, y: 16 }">{{ pg.title }}</h1>
        <p data-cms-field="fengShuiPage.subtitle" v-reveal="{ delay: 190, y: 14 }">{{ pg.subtitle }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <!-- 1. Interactive Input Control Panel -->
        <div class="fs-control-card" v-reveal="{ delay: 80, y: 14 }">
          <div class="fs-mode-header">
            <div class="fs-mode-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                class="fs-mode-btn"
                :class="{ 'is-active': mode === 'solo' }"
                @click="mode = 'solo'"
              >
                <User :size="16" />
                <span>{{ ui.modeSolo }}</span>
              </button>
              <button
                type="button"
                role="tab"
                class="fs-mode-btn"
                :class="{ 'is-active': mode === 'couple' }"
                @click="mode = 'couple'"
              >
                <Users :size="16" />
                <span>{{ ui.modeCouple }}</span>
              </button>
            </div>
            <span class="fs-instant-badge">
              <Compass :size="14" /> {{ ui.instantBadge }}
            </span>
          </div>

          <div class="fs-inputs-grid" :class="{ 'is-couple': mode === 'couple' }">
            <!-- Person 1 -->
            <div class="fs-person-box">
              <div class="fs-person-head">
                <span class="fs-step-dot">01</span>
                <strong>{{ mode === 'couple' ? ui.person1Couple : ui.person1Solo }}</strong>
              </div>
              <div class="fs-person-fields">
                <div class="field" style="margin-bottom: 0">
                  <label>{{ ui.birthYear }}</label>
                  <input v-model.number="p1Year" type="number" min="1930" max="2035" step="1" />
                </div>
                <div class="field" style="margin-bottom: 0">
                  <label>{{ ui.gender }}</label>
                  <div class="gender-toggle">
                    <button
                      type="button"
                      :class="{ 'is-active': p1Gender === 'male' }"
                      @click="p1Gender = 'male'"
                    >
                      {{ ui.male }}
                    </button>
                    <button
                      type="button"
                      :class="{ 'is-active': p1Gender === 'female' }"
                      @click="p1Gender = 'female'"
                    >
                      {{ ui.female }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Person 2 (Couple mode) -->
            <div v-if="mode === 'couple'" class="fs-person-box fs-person-box--p2">
              <div class="fs-person-head">
                <span class="fs-step-dot fs-step-dot--bronze">02</span>
                <strong>{{ ui.person2Couple }}</strong>
              </div>
              <div class="fs-person-fields">
                <div class="field" style="margin-bottom: 0">
                  <label>{{ ui.birthYear }}</label>
                  <input v-model.number="p2Year" type="number" min="1930" max="2035" step="1" />
                </div>
                <div class="field" style="margin-bottom: 0">
                  <label>{{ ui.gender }}</label>
                  <div class="gender-toggle">
                    <button
                      type="button"
                      :class="{ 'is-active': p2Gender === 'male' }"
                      @click="p2Gender = 'male'"
                    >
                      {{ ui.male }}
                    </button>
                    <button
                      type="button"
                      :class="{ 'is-active': p2Gender === 'female' }"
                      @click="p2Gender = 'female'"
                    >
                      {{ ui.female }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Optional Site Facing & Planned Build Year -->
            <div class="fs-person-box fs-person-box--extra">
              <div class="fs-person-head">
                <span class="fs-step-dot fs-step-dot--soft"><HomeIcon :size="13" /></span>
                <strong>{{ ui.siteParams }}</strong>
              </div>
              <div class="fs-person-fields">
                <div class="field" style="margin-bottom: 0">
                  <label>{{ ui.existingHouseDir }}</label>
                  <select v-model="selectedDir">
                    <option value="">{{ ui.autoBestDir }}</option>
                    <option v-for="d in DIRECTIONS" :key="d.key" :value="d.key">
                      {{ getDirectionLabel(d.key, lang) }}
                    </option>
                  </select>
                </div>
                <div class="field" style="margin-bottom: 0">
                  <label>{{ ui.buildYear }}</label>
                  <input v-model.number="buildYear" type="number" min="2024" max="2045" step="1" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. Main Split: Interactive Compass (Left) + Profiles & Directions (Right) -->
        <div class="fs-main-grid">
          <div class="fs-compass-col" v-reveal>
            <FengShuiCompass
              :p1="profile1"
              :p2="profile2"
              :couple="coupleAnalysis"
              :is-couple="mode === 'couple'"
              v-model:view-mode="compassViewMode"
              :selected-dir="effectiveDirKey"
              :labels="compassLabels"
              @select-dir="onSelectCompassDir"
            />
          </div>

          <div class="fs-summary-col" v-reveal="100">
            <!-- Profile Cards -->
            <div class="fs-profiles-row" :class="{ 'is-couple': mode === 'couple' }">
              <div class="fs-profile-card">
                <span class="fs-card-tag">{{ mode === 'couple' ? ui.person1Couple : ui.profileTag }}</span>
                <div class="fs-profile-top">
                  <h3>{{ profile1.year }} · {{ profile1.canChi }}</h3>
                  <span class="fs-el-pill">{{ profile1.elementLabel }}</span>
                </div>
                <dl class="fs-meta-list">
                  <div>
                    <dt>{{ ui.napAm }}</dt>
                    <dd>{{ profile1.napAmName }}</dd>
                  </div>
                  <div>
                    <dt>{{ ui.kuaPalace }}</dt>
                    <dd><strong>{{ profile1.trigram }}</strong> · {{ profile1.groupLabel }}</dd>
                  </div>
                </dl>
              </div>

              <div v-if="mode === 'couple' && profile2" class="fs-profile-card">
                <span class="fs-card-tag fs-card-tag--bronze">{{ ui.person2Couple }}</span>
                <div class="fs-profile-top">
                  <h3>{{ profile2.year }} · {{ profile2.canChi }}</h3>
                  <span class="fs-el-pill">{{ profile2.elementLabel }}</span>
                </div>
                <dl class="fs-meta-list">
                  <div>
                    <dt>{{ ui.napAm }}</dt>
                    <dd>{{ profile2.napAmName }}</dd>
                  </div>
                  <div>
                    <dt>{{ ui.kuaPalace }}</dt>
                    <dd><strong>{{ profile2.trigram }}</strong> · {{ profile2.groupLabel }}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Couple Synergy Banner -->
            <div v-if="mode === 'couple' && coupleAnalysis" class="fs-couple-banner">
              <div class="fs-couple-score">
                <strong>{{ coupleAnalysis.totalScore }}%</strong>
                <span>{{ ui.harmonyScore }}</span>
              </div>
              <div class="fs-couple-body">
                <div class="fs-couple-badges">
                  <span class="badge badge--ok">{{ coupleAnalysis.elementRelationLabel }}</span>
                  <span class="badge" :class="coupleAnalysis.sameGroup ? 'badge--ok' : 'badge--warn'">
                    {{ coupleAnalysis.sameGroup ? ui.sameGroupBadge : ui.diffGroupBadge }}
                  </span>
                </div>
                <p>
                  <template v-if="coupleAnalysis.sameGroup">
                    {{ ui.coupleSameDesc }}
                  </template>
                  <template v-else>
                    {{ ui.coupleDiffDesc }}
                  </template>
                </p>
              </div>
            </div>

            <!-- 4 Auspicious & 4 Unfavorable Directions -->
            <div class="fs-dirs-block">
              <div class="fs-dirs-head">
                <h4>{{ ui.goodDirsTitle }}</h4>
                <small>{{ ui.clickDirHint }}</small>
              </div>
              <div class="fs-dirs-grid">
                <button
                  v-for="d in activeDisplayGoodDirs"
                  :key="`g-${d.key}`"
                  type="button"
                  class="fs-dir-chip is-good"
                  :class="{ 'is-selected': effectiveDirKey === d.key }"
                  @click="onSelectCompassDir(d.key)"
                >
                  <div class="fs-dir-chip__top">
                    <strong>{{ d.dirLabel }}</strong>
                    <span class="fs-star-badge">{{ d.starShort }}</span>
                  </div>
                  <small>{{ d.starDesc }}</small>
                </button>
              </div>

              <h4 class="fs-bad-heading">{{ ui.badDirsTitle }}</h4>
              <div class="fs-bad-row">
                <button
                  v-for="d in activeDisplayBadDirs"
                  :key="`b-${d.key}`"
                  type="button"
                  class="fs-bad-pill"
                  :class="{ 'is-selected': effectiveDirKey === d.key }"
                  @click="onSelectCompassDir(d.key)"
                >
                  <strong>{{ d.dirLabel }}</strong>
                  <span>{{ d.starShort }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Selected House Direction Audit & Contemporary Architectural Remedies -->
        <div v-if="houseEval" class="fs-remedy-card" :class="`is-${houseEval.status}`" v-reveal>
          <div class="fs-remedy-head">
            <div>
              <span class="eyebrow" style="margin-bottom: 6px">{{ ui.dirCheckEyebrow }}</span>
              <h3>
                {{ ui.houseFacingPrefix }} {{ houseEval.dirLabel }}
                <span class="fs-remedy-tag">{{ houseStatusLabel }}</span>
              </h3>
            </div>
            <div class="fs-stars" :aria-label="`${houseEval.stars}/5`">
              <Star
                v-for="n in 5"
                :key="n"
                :size="17"
                :fill="n <= houseEval.stars ? 'currentColor' : 'none'"
              />
            </div>
          </div>

          <div class="fs-remedy-meta">
            <span>
              <strong>{{ mode === 'couple' ? `${ui.person1Couple} (${profile1.year})` : ui.ownerLabel }}:</strong>
              {{ houseEval.p1Star.starLabel }}
            </span>
            <span v-if="mode === 'couple' && houseEval.p2Star">
              <strong>{{ ui.person2Couple }} ({{ profile2.year }}):</strong>
              {{ houseEval.p2Star.starLabel }}
            </span>
          </div>

          <ul class="fs-remedy-list">
            <li v-for="(tip, idx) in houseEval.remedyTips" :key="idx">
              <CheckCircle2 :size="16" />
              <span>{{ tip }}</span>
            </li>
          </ul>
        </div>

        <!-- 4. Architectural Space Zoning + Curated Interior Material Palette -->
        <div class="fs-section-split">
          <div class="fs-panel" v-reveal>
            <span class="eyebrow">{{ ui.zoningEyebrow }}</span>
            <h2 class="fs-panel-title">{{ ui.zoningTitle }}</h2>

            <div class="fs-zoning-grid">
              <div class="fs-zone-box">
                <span class="fs-zone-num">01</span>
                <h4>{{ ui.zoneDoor }}</h4>
                <strong class="fs-zone-dir">{{ primaryRecommendedDir.dirLabel }}</strong>
                <p>{{ ui.zoneDoorDesc }}</p>
              </div>
              <div class="fs-zone-box">
                <span class="fs-zone-num">02</span>
                <h4>{{ ui.zoneKitchen }}</h4>
                <strong class="fs-zone-dir">
                  {{ ui.sitAt }} {{ profile1.kitchenBaseDir.dirLabel }} · {{ ui.faceTo }} {{ profile1.bestDir.dirLabel }}
                </strong>
                <p>{{ ui.zoneKitchenDesc }}</p>
              </div>
              <div class="fs-zone-box">
                <span class="fs-zone-num">03</span>
                <h4>{{ ui.zoneBedroom }}</h4>
                <strong class="fs-zone-dir">
                  {{ mode === 'couple' && profile2 && !coupleAnalysis.sameGroup ? profile2.healthDir.dirLabel : profile1.healthDir.dirLabel }}
                </strong>
                <p>{{ mode === 'couple' && profile2 && !coupleAnalysis.sameGroup ? ui.zoneBedroomCoupleDesc : ui.zoneBedroomDesc }}</p>
              </div>
              <div class="fs-zone-box">
                <span class="fs-zone-num">04</span>
                <h4>{{ ui.zoneStudy }}</h4>
                <strong class="fs-zone-dir">{{ profile1.clarityDir.dirLabel }} · {{ profile1.harmonyDir.dirLabel }}</strong>
                <p>{{ ui.zoneStudyDesc }}</p>
              </div>
            </div>
          </div>

          <div class="fs-panel" v-reveal="100">
            <span class="eyebrow">{{ ui.paletteEyebrow }}</span>
            <h2 class="fs-panel-title">{{ ui.paletteTitle }}</h2>

            <p v-if="mode === 'couple' && coupleAnalysis?.bridgeElement" class="fs-bridge-note">
              <Sparkles :size="15" />
              <span>
                {{ ui.bridgePrefix }}
                <strong>{{ pickLang(coupleAnalysis.bridgeElement.label, lang) }}</strong>
                — {{ ui.bridgeSuffix }}
              </span>
            </p>

            <div class="fs-swatch-grid">
              <div v-for="sw in activeSwatches" :key="sw.hex" class="fs-swatch-card">
                <span class="fs-swatch-color" :style="{ background: sw.hex }"></span>
                <div class="fs-swatch-meta">
                  <strong>{{ pickLang(sw.name, lang) }}</strong>
                  <small>{{ sw.hex }}</small>
                </div>
              </div>
            </div>

            <div class="fs-mat-box">
              <strong>{{ ui.materialsLabel }}</strong>
              <p>{{ activeMaterialsText }}</p>
            </div>
            <div class="fs-mat-box fs-mat-box--avoid">
              <strong>{{ ui.avoidLabel }}</strong>
              <p>{{ pickLang(profile1.element.avoidColors, lang) }}</p>
            </div>
          </div>
        </div>

        <!-- 5. Auspicious Construction Year Checker (Tam Tai · Kim Lâu · Hoang Ốc) -->
        <div class="fs-year-card" v-reveal>
          <div class="fs-year-head">
            <div>
              <span class="eyebrow">{{ ui.yearCheckEyebrow }}</span>
              <h2 class="fs-panel-title" style="margin-bottom: 4px">
                {{ ui.yearCheckTitle }} {{ safeBuildYear }}
              </h2>
            </div>
            <div class="fs-year-picks">
              <span>{{ ui.nextGoodYears }}:</span>
              <button
                v-for="y in suggestedGoodYears"
                :key="y"
                type="button"
                class="fs-year-pill"
                :class="{ 'is-active': safeBuildYear === y }"
                @click="buildYear = y"
              >
                {{ y }}
              </button>
            </div>
          </div>

          <div class="fs-year-grid" :class="{ 'is-couple': mode === 'couple' }">
            <div class="fs-year-person">
              <div class="fs-year-person__head">
                <strong>
                  {{ mode === 'couple' ? ui.person1Couple : ui.ownerLabel }} — {{ profile1.year }}
                  ({{ buildCheck1.lunarAge }} {{ ui.lunarAgeUnit }})
                </strong>
                <span class="badge" :class="buildCheck1.isGreat ? 'badge--ok' : 'badge--warn'">
                  {{ buildCheck1.isGreat ? ui.yearGreat : ui.yearCaution }}
                </span>
              </div>
              <div class="fs-trifecta">
                <div class="fs-tri-item" :class="buildCheck1.tamTaiBad ? 'is-bad' : 'is-ok'">
                  <span>{{ ui.tamTai }}</span>
                  <strong>{{ buildCheck1.tamTaiBad ? ui.violated : ui.clear }}</strong>
                </div>
                <div class="fs-tri-item" :class="buildCheck1.kimLauBad ? 'is-bad' : 'is-ok'">
                  <span>{{ ui.kimLau }}</span>
                  <strong>{{ buildCheck1.kimLauBad ? buildCheck1.kimLauDetail : ui.clear }}</strong>
                </div>
                <div class="fs-tri-item" :class="buildCheck1.hoangOcBad ? 'is-bad' : 'is-ok'">
                  <span>{{ ui.hoangOc }}</span>
                  <strong>{{ buildCheck1.hoangOcLabel }}</strong>
                </div>
              </div>
            </div>

            <div v-if="mode === 'couple' && buildCheck2" class="fs-year-person">
              <div class="fs-year-person__head">
                <strong>
                  {{ ui.person2Couple }} — {{ profile2.year }}
                  ({{ buildCheck2.lunarAge }} {{ ui.lunarAgeUnit }})
                </strong>
                <span class="badge" :class="buildCheck2.isGreat ? 'badge--ok' : 'badge--warn'">
                  {{ buildCheck2.isGreat ? ui.yearGreat : ui.yearCaution }}
                </span>
              </div>
              <div class="fs-trifecta">
                <div class="fs-tri-item" :class="buildCheck2.tamTaiBad ? 'is-bad' : 'is-ok'">
                  <span>{{ ui.tamTai }}</span>
                  <strong>{{ buildCheck2.tamTaiBad ? ui.violated : ui.clear }}</strong>
                </div>
                <div class="fs-tri-item" :class="buildCheck2.kimLauBad ? 'is-bad' : 'is-ok'">
                  <span>{{ ui.kimLau }}</span>
                  <strong>{{ buildCheck2.kimLauBad ? buildCheck2.kimLauDetail : ui.clear }}</strong>
                </div>
                <div class="fs-tri-item" :class="buildCheck2.hoangOcBad ? 'is-bad' : 'is-ok'">
                  <span>{{ ui.hoangOc }}</span>
                  <strong>{{ buildCheck2.hoangOcLabel }}</strong>
                </div>
              </div>
            </div>
          </div>

          <p v-if="coupleYearAdvice" class="fs-year-advice">
            <CheckCircle2 :size="16" />
            <span>{{ coupleYearAdvice }}</span>
          </p>
        </div>

        <!-- 6. High-Conversion Consultation CTA (Pre-fills Feng Shui Profile!) -->
        <div class="fs-cta-band" v-reveal>
          <div class="fs-cta-text">
            <span class="eyebrow" style="color: var(--bronze-bright)" data-cms-field="fengShuiPage.ctaEyebrow">
              {{ pg.ctaEyebrow }}
            </span>
            <h2 data-cms-field="fengShuiPage.ctaTitle">{{ pg.ctaTitle }}</h2>
            <p data-cms-field="fengShuiPage.ctaDesc">{{ pg.ctaDesc }}</p>
          </div>
          <div class="fs-cta-actions">
            <button
              type="button"
              class="btn btn--bronze"
              data-cms-field="fengShuiPage.ctaBtn"
              @click="requestFengShuiConsult"
            >
              {{ pg.ctaBtn }} <ArrowRight :size="16" />
            </button>
          </div>
        </div>

        <!-- 7. Recommended PH_47 Projects Matching Architectural Harmony -->
        <div v-if="suggestedProjects.length" class="fs-related-block" v-reveal>
          <div class="section-head">
            <div>
              <span class="eyebrow">{{ ui.suggestedEyebrow }}</span>
              <h2 class="section-title">{{ ui.suggestedTitle }}</h2>
            </div>
            <RouterLink :to="lp('/du-an')" class="btn btn--outline">
              {{ t('ctaAllProjects') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>
          <div class="grid-3">
            <article v-for="prj in suggestedProjects" :key="prj.id" class="arch-card">
              <RouterLink
                :to="lp(`/du-an/${prj.slug}`)"
                target="_blank"
                rel="noopener noreferrer"
                class="arch-card__media"
              >
                <img :src="prj.coverImage" :alt="prj.coverAlt || field(prj, 'title')" loading="lazy" />
                <span class="arch-card__badge">{{ prj.categoryName }}</span>
              </RouterLink>
              <div class="arch-card__body">
                <div class="arch-card__meta">
                  <span v-if="prj.style">{{ prj.style }}</span>
                  <span v-if="prj.area">· {{ prj.area }}</span>
                </div>
                <h3 class="arch-card__title">
                  <RouterLink :to="lp(`/du-an/${prj.slug}`)" target="_blank" rel="noopener noreferrer">
                    {{ field(prj, 'title') }}
                  </RouterLink>
                </h3>
                <p class="arch-card__desc">{{ field(prj, 'summary') }}</p>
                <div class="arch-card__foot">
                  <span style="color: var(--ink-subtle)">{{ prj.scale }}</span>
                  <RouterLink
                    :to="lp(`/du-an/${prj.slug}`)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn--ghost"
                  >
                    {{ t('ctaViewProject') }} <ArrowRight :size="14" />
                  </RouterLink>
                </div>
              </div>
            </article>
          </div>
        </div>

        <!-- 8. SEO FAQ Accordion (Matches FAQPage JSON-LD) -->
        <div v-if="faqItems.length" class="fs-faq-block" v-reveal>
          <span class="eyebrow">FAQ</span>
          <h2 class="section-title" style="margin-bottom: 22px">{{ t('faqHeading') }}</h2>
          <div class="fs-faq-list" data-cms-field="fengShuiPage.faqs">
            <details v-for="(faq, idx) in faqItems" :key="idx" class="fs-faq-item" :open="idx === 0">
              <summary>{{ faq.q }}</summary>
              <p>{{ faq.a }}</p>
            </details>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import {
  User,
  Users,
  Compass,
  Home as HomeIcon,
  Star,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-vue-next'
import FengShuiCompass from '../components/FengShuiCompass.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { buildFengShuiJsonLd } from '../../shared/blogSeo.js'
import {
  DIRECTIONS,
  pickLang,
  getDirectionLabel,
  calculatePersonProfile,
  analyzeCoupleCompatibility,
  evaluateHouseDirection,
  evaluateBuildYear,
  findNextGoodBuildYears,
} from '../../shared/fengShui.js'

const store = useSiteStore()
const { lang, pageContent, t, lp, field } = useI18n()

const currentYear = new Date().getFullYear()
const mode = ref('couple')
const p1Year = ref(1992)
const p1Gender = ref('male')
const p2Year = ref(1994)
const p2Gender = ref('female')
const selectedDir = ref('')
const buildYear = ref(currentYear)
const compassViewMode = ref('couple')

const pg = computed(() => pageContent.value.fengShuiPage)
const safeBuildYear = computed(() => Math.min(2045, Math.max(2024, Math.round(Number(buildYear.value) || currentYear))))

const profile1 = computed(() => calculatePersonProfile(p1Year.value, p1Gender.value, lang.value))
const profile2 = computed(() =>
  mode.value === 'couple' ? calculatePersonProfile(p2Year.value, p2Gender.value, lang.value) : null,
)
const coupleAnalysis = computed(() =>
  mode.value === 'couple' && profile2.value
    ? analyzeCoupleCompatibility(profile1.value, profile2.value, lang.value)
    : null,
)

const primaryRecommendedDir = computed(() => {
  if (mode.value === 'couple' && coupleAnalysis.value?.bestSharedDirs?.length) {
    return coupleAnalysis.value.bestSharedDirs[0]
  }
  return profile1.value.bestDir
})

const effectiveDirKey = computed(() => selectedDir.value || primaryRecommendedDir.value?.key || 'N')

const activeDisplayProfile = computed(() => {
  if (mode.value === 'couple' && compassViewMode.value === 'p2' && profile2.value) return profile2.value
  return profile1.value
})

const activeDisplayGoodDirs = computed(() => activeDisplayProfile.value.goodDirections)
const activeDisplayBadDirs = computed(() => activeDisplayProfile.value.badDirections)

const houseEval = computed(() =>
  evaluateHouseDirection(effectiveDirKey.value, profile1.value, profile2.value, lang.value),
)

const activeSwatches = computed(() => {
  if (mode.value === 'couple' && coupleAnalysis.value) {
    return coupleAnalysis.value.recommendedSwatches
  }
  return profile1.value.element.swatches
})

const activeMaterialsText = computed(() => {
  if (mode.value === 'couple' && coupleAnalysis.value?.bridgeElement) {
    return pickLang(coupleAnalysis.value.bridgeElement.materials, lang.value)
  }
  return pickLang(profile1.value.element.materials, lang.value)
})

const buildCheck1 = computed(() => evaluateBuildYear(profile1.value.year, safeBuildYear.value, lang.value))
const buildCheck2 = computed(() =>
  mode.value === 'couple' && profile2.value
    ? evaluateBuildYear(profile2.value.year, safeBuildYear.value, lang.value)
    : null,
)

const suggestedGoodYears = computed(() => {
  const y1 = findNextGoodBuildYears(profile1.value.year, currentYear, 3, lang.value)
  if (mode.value !== 'couple' || !profile2.value) return y1
  const combined = []
  for (let y = currentYear; y <= currentYear + 18 && combined.length < 3; y += 1) {
    const c1 = evaluateBuildYear(profile1.value.year, y, lang.value)
    const c2 = evaluateBuildYear(profile2.value.year, y, lang.value)
    if (c1.isGreat || c2.isGreat) combined.push(y)
  }
  return combined.length ? combined : y1
})

const suggestedProjects = computed(() =>
  store.projects.filter((p) => p.status !== 'draft' && p.status !== 'hidden').slice(0, 3),
)

const faqItems = computed(() => (Array.isArray(pg.value?.faqs) ? pg.value.faqs.filter((f) => f?.q && f?.a) : []))

function onSelectCompassDir(dirKey) {
  selectedDir.value = dirKey
}

// 6-language UI dictionary for the interactive Feng Shui studio
const FS_UI = {
  vi: {
    modeSolo: '1 Người (Gia chủ)',
    modeCouple: 'Cặp đôi (Vợ & Chồng)',
    instantBadge: 'Tính tức thì theo Bát Trạch Minh Cảnh',
    person1Solo: 'Thông tin Gia chủ',
    person1Couple: 'Người 1 (Chồng / Gia chủ chính)',
    person2Couple: 'Người 2 (Vợ / Bạn đời)',
    siteParams: 'Hướng nhà & Năm xây',
    birthYear: 'Năm sinh (Dương lịch)',
    gender: 'Giới tính',
    male: 'Nam',
    female: 'Nữ',
    existingHouseDir: 'Hướng nhà / đất (tùy chọn)',
    autoBestDir: 'Tự chọn hướng Đại Cát nhất',
    buildYear: 'Năm dự kiến xây / sửa',
    profileTag: 'HỒ SƠ BẢN MỆNH',
    ownerLabel: 'Gia chủ',
    napAm: 'Ngũ Hành Nạp Âm',
    kuaPalace: 'Cung Phi Bát Trạch',
    harmonyScore: 'Độ hòa hợp',
    sameGroupBadge: 'Cùng nhóm Tứ Mệnh — Rất thuận chọn hướng nhà',
    diffGroupBadge: 'Khác Đông / Tây Tứ Mệnh — Dùng giải pháp cân bằng nội thất',
    coupleSameDesc: 'Cả hai cùng một nhóm Trạch Mệnh nên dễ chọn hướng cửa chính Đại Cát hợp cho cả hai người.',
    coupleDiffDesc: 'Ưu tiên hướng cửa chính theo Gia chủ chính (Người 1), đồng thời xoay hướng phòng ngủ, bếp và bàn làm việc hỗ trợ cung tốt cho Người 2.',
    goodDirsTitle: '4 Hướng Tốt nên ưu tiên',
    badDirsTitle: '4 Hướng Cần tránh mở cửa chính (nên bố trí kho, WC, tọa bếp)',
    clickDirHint: 'Chạm từng hướng để xoay la bàn & xem phân tích',
    dirCheckEyebrow: 'ĐÁNH GIÁ HƯỚNG NHÀ & HÓA GIẢI KIẾN TRÚC',
    houseFacingPrefix: 'Phân tích nhà hướng',
    statusGreat: 'Đại Cát — Rất Hợp',
    statusGood: 'Cát Lợi — Hợp Tuổi',
    statusMixed: 'Cân bằng Cặp đôi',
    statusRemedy: 'Cần Hóa Giải Nhẹ',
    statusRemedyStrong: 'Nên Hóa Giải Kiến Trúc',
    zoningEyebrow: 'BỐ TRÍ CÔNG NĂNG',
    zoningTitle: 'Định hướng không gian kiến trúc chuẩn Bát Trạch',
    zoneDoor: 'Cửa chính & Mặt tiền',
    zoneDoorDesc: 'Mở đón gió mát & sinh khí tự nhiên, tối ưu tỷ lệ ánh sáng cho phòng khách.',
    zoneKitchen: 'Khu Bếp (Tọa Hung Hướng Cát)',
    sitAt: 'Đặt tại',
    faceTo: 'quay về',
    zoneKitchenDesc: 'Đặt bếp ở cung xấu để chế ngự, mặt bếp và hướng đứng nấu nhìn về cung tốt.',
    zoneBedroom: 'Phòng ngủ Master & Đầu giường',
    zoneBedroomDesc: 'Ưu tiên cung Thiên Y tăng cường sức khỏe, giấc ngủ sâu và sự hồi phục.',
    zoneBedroomCoupleDesc: 'Xoay phòng ngủ chính & đầu giường về cung Thiên Y của Người 2 để cân bằng năng lượng cho cả cặp đôi.',
    zoneStudy: 'Bàn làm việc & Phòng thờ',
    zoneStudyDesc: 'Giúp đầu óc minh mẫn, sự nghiệp vững vàng và gia đạo êm ấm gắn kết.',
    paletteEyebrow: 'VẬT LIỆU & SẮC ĐỘ NỘI THẤT',
    paletteTitle: 'Bảng màu & Vật liệu kiến trúc hợp bản mệnh',
    bridgePrefix: 'Màu cầu nối trung hòa Ngũ Hành cho cặp đôi: Hành',
    bridgeSuffix: 'giúp không gian êm dịu và dung hòa cả hai mệnh.',
    materialsLabel: 'Vật liệu hoàn thiện đề xuất',
    avoidLabel: 'Tông màu nên tiết chế',
    yearCheckEyebrow: 'XEM TUỔI XÂY / SỬA NHÀ',
    yearCheckTitle: 'Kiểm tra tuổi động thổ năm',
    nextGoodYears: 'Các năm đẹp gần nhất',
    lunarAgeUnit: 'tuổi mụ',
    yearGreat: 'Năm Rất Đẹp',
    yearCaution: 'Cần Cân Nhắc',
    tamTai: 'Tam Tai',
    kimLau: 'Kim Lâu',
    hoangOc: 'Hoang Ốc',
    clear: 'Không phạm (Tốt)',
    violated: 'Phạm Tam Tai',
    suggestedEyebrow: 'GỢI Ý THAM KHẢO TỪ PH_47',
    suggestedTitle: 'Công trình ứng dụng phong thủy kiến trúc',
    viewCouple: 'Tổng hợp Cặp đôi',
    person1: 'Người 1',
    person2: 'Người 2',
    compassTitle: 'La bàn Bát Trạch Kiến trúc',
    legendGood: 'Hướng Tốt',
    legendMixed: 'Hợp 1/2 người',
    legendBad: 'Cần tránh / Tọa bếp',
    compassHint: 'Bấm trực tiếp vào bất kỳ hướng nào trên la bàn để kiểm tra độ hợp & cách hóa giải.',
    mixedGroupShort: 'Đông · Tây cân bằng',
  },
  en: {
    modeSolo: 'Solo Homeowner',
    modeCouple: 'Couple (2 Partners)',
    instantBadge: 'Instant Eight-Mansions Calculation',
    person1Solo: 'Homeowner Profile',
    person1Couple: 'Partner 1 (Primary)',
    person2Couple: 'Partner 2',
    siteParams: 'Site Direction & Build Year',
    birthYear: 'Birth Year',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    existingHouseDir: 'Existing House Facing (Optional)',
    autoBestDir: 'Auto-select Top Auspicious',
    buildYear: 'Planned Build / Renovation Year',
    profileTag: 'PERSONAL PROFILE',
    ownerLabel: 'Homeowner',
    napAm: 'Five-Element Essence',
    kuaPalace: 'Kua Trigram & Group',
    harmonyScore: 'Synergy',
    sameGroupBadge: 'Same Life Group — Effortless Shared Alignment',
    diffGroupBadge: 'East / West Pair — Balanced via Interior Zoning',
    coupleSameDesc: 'Both partners belong to the same directional group, making it effortless to select a shared auspicious main entrance.',
    coupleDiffDesc: 'Align the main entrance with Partner 1 while orienting the master bedroom, kitchen, and study to empower Partner 2.',
    goodDirsTitle: '4 Auspicious Directions',
    badDirsTitle: '4 Sectors to Reserve for Utility, WC, or Stove Base',
    clickDirHint: 'Tap any direction to rotate compass & inspect remedies',
    dirCheckEyebrow: 'ORIENTATION AUDIT & ARCHITECTURAL REMEDIES',
    houseFacingPrefix: 'Facing Analysis:',
    statusGreat: 'Highly Auspicious',
    statusGood: 'Auspicious Match',
    statusMixed: 'Couple Balance Needed',
    statusRemedy: 'Light Remedy Advised',
    statusRemedyStrong: 'Architectural Remedy Advised',
    zoningEyebrow: 'SPATIAL ZONING',
    zoningTitle: 'Eight-Mansions Architectural Layout Guide',
    zoneDoor: 'Main Entrance & Facade',
    zoneDoorDesc: 'Invite natural airflow, morning light, and strong positive momentum into the living core.',
    zoneKitchen: 'Kitchen (Suppress Bad, Face Good)',
    sitAt: 'Anchor in',
    faceTo: 'face',
    zoneKitchenDesc: 'Place the stove base in a quiet/unfavorable sector while facing an auspicious direction.',
    zoneBedroom: 'Master Suite & Bedhead',
    zoneBedroomDesc: 'Prioritize Tian Yi (Health) for deep restorative sleep and daily vitality.',
    zoneBedroomCoupleDesc: 'Orient the master suite toward Partner 2’s Health sector to harmonize East–West balance.',
    zoneStudy: 'Study Desk & Sanctuary',
    zoneStudyDesc: 'Cultivates calm focus, decisive clarity, and enduring family harmony.',
    paletteEyebrow: 'CURATED INTERIOR MATERIALITY',
    paletteTitle: 'Element-Aligned Colors & Architectural Finishes',
    bridgePrefix: 'Mediating Bridge Element for this couple:',
    bridgeSuffix: 'creates serene visual balance across every room.',
    materialsLabel: 'Recommended Architectural Materials',
    avoidLabel: 'Tones to Moderate',
    yearCheckEyebrow: 'CONSTRUCTION TIMING',
    yearCheckTitle: 'Groundbreaking Assessment for',
    nextGoodYears: 'Nearest Ideal Years',
    lunarAgeUnit: 'lunar yrs',
    yearGreat: 'Ideal Year',
    yearCaution: 'Check Carefully',
    tamTai: 'Tam Tai Cycle',
    kimLau: 'Kim Lau',
    hoangOc: 'Hoang Oc',
    clear: 'Clear (Favorable)',
    violated: 'In Tam Tai Cycle',
    suggestedEyebrow: 'CURATED BY PH_47 DESIGN',
    suggestedTitle: 'Spaces Designed in Spatial Harmony',
    viewCouple: 'Couple Combined',
    person1: 'Partner 1',
    person2: 'Partner 2',
    compassTitle: 'Architectural Eight-Mansions Compass',
    legendGood: 'Auspicious',
    legendMixed: '1/2 Match',
    legendBad: 'Avoid / Utility',
    compassHint: 'Click any direction directly on the compass to inspect architectural tips.',
    mixedGroupShort: 'East · West Balance',
  },
  zh: {
    modeSolo: '单人业主',
    modeCouple: '夫妻 / 伴侣合测',
    instantBadge: '八宅明镜实时测算',
    person1Solo: '业主信息',
    person1Couple: '第一位（主要户主）',
    person2Couple: '第二位（伴侣）',
    siteParams: '房屋朝向与建房年份',
    birthYear: '出生年份（公历）',
    gender: '性别',
    male: '男',
    female: '女',
    existingHouseDir: '现有房屋朝向（可选）',
    autoBestDir: '自动推荐第一吉向',
    buildYear: '计划建房 / 装修年份',
    profileTag: '命理档案',
    ownerLabel: '业主',
    napAm: '纳音五行',
    kuaPalace: '八宅命卦',
    harmonyScore: '契合度',
    sameGroupBadge: '同属一派命卦 — 极易选定共同吉向',
    diffGroupBadge: '东西四命互补 — 通过空间分区平衡',
    coupleSameDesc: '双方同属东四命或西四命，大门与主要采光面可同时旺及两人。',
    coupleDiffDesc: '大门优先契合第一位，主卧床头、厨房及书房朝向精准照顾第二位吉方。',
    goodDirsTitle: '四大吉方推荐',
    badDirsTitle: '四大不利方位（宜布置卫生间、储藏或灶台坐位）',
    clickDirHint: '点击方位旋转罗盘查看详解',
    dirCheckEyebrow: '朝向评估与现代建筑化解方案',
    houseFacingPrefix: '房屋朝向分析：',
    statusGreat: '大吉首选',
    statusGood: '吉向相合',
    statusMixed: '夫妻分区调和',
    statusRemedy: '建议轻度优化',
    statusRemedyStrong: '建议建筑布局化解',
    zoningEyebrow: '空间动线规划',
    zoningTitle: '八宅建筑功能布局指南',
    zoneDoor: '入户大门与立面',
    zoneDoorDesc: '引入自然采光与穿堂清风，提升客厅主空间气场。',
    zoneKitchen: '厨房布局（坐凶朝吉）',
    sitAt: '坐落',
    faceTo: '朝向',
    zoneKitchenDesc: '灶台压于不利方位，朝向吉方以化煞稳财。',
    zoneBedroom: '主卧与床头朝向',
    zoneBedroomDesc: '优先天医方位，促进深度睡眠与身心恢复。',
    zoneBedroomCoupleDesc: '将主卧朝向第二位的天医吉位，平衡东西四命能量。',
    zoneStudy: '书房办公与静室',
    zoneStudyDesc: '助力专注思考、事业稳健与家庭和睦。',
    paletteEyebrow: '材质与色彩美学',
    paletteTitle: '契合五行的建筑色彩与材质搭配',
    bridgePrefix: '双方五行通关调和元素：',
    bridgeSuffix: '令全屋材质氛围自然融洽。',
    materialsLabel: '推荐建筑与装饰材质',
    avoidLabel: '建议节制色系',
    yearCheckEyebrow: '动土建房吉年',
    yearCheckTitle: '建房年份契合检测：',
    nextGoodYears: '近期优选吉年',
    lunarAgeUnit: '虚岁',
    yearGreat: '适宜动土',
    yearCaution: '建议斟酌',
    tamTai: '三灾',
    kimLau: '金楼',
    hoangOc: '荒屋',
    clear: '无冲煞（吉）',
    violated: '值三灾年',
    suggestedEyebrow: 'PH_47 精选案例',
    suggestedTitle: '融合空间风水的建筑作品',
    viewCouple: '夫妻合盘',
    person1: '第一位',
    person2: '第二位',
    compassTitle: '八宅建筑交互罗盘',
    legendGood: '吉方',
    legendMixed: '一方吉',
    legendBad: '宜功能区',
    compassHint: '点击罗盘任意方位即可实时查看建筑优化建议。',
    mixedGroupShort: '东西互补',
  },
  ko: {
    modeSolo: '1인 (건축주)',
    modeCouple: '부부 / 커플 (2인)',
    instantBadge: '팔택명경 즉시 분석',
    person1Solo: '건축주 정보',
    person1Couple: '1인 (주 거주자)',
    person2Couple: '2인 (배우자)',
    siteParams: '집 방향 & 건축 연도',
    birthYear: '출생 연도 (양력)',
    gender: '성별',
    male: '남성',
    female: '여성',
    existingHouseDir: '현재 집/대지 방향 (선택)',
    autoBestDir: '최상 길방 자동 선택',
    buildYear: '건축 / 리모델링 예정 연도',
    profileTag: '오행·팔택 프로필',
    ownerLabel: '건축주',
    napAm: '납음 오행',
    kuaPalace: '팔택 본명궁',
    harmonyScore: '조화도',
    sameGroupBadge: '동일 그룹 — 두 분 모두에게 좋은 방향 선정 용이',
    diffGroupBadge: '동·서사명 조합 — 공간 분리 배치로 균형 완성',
    coupleSameDesc: '두 분 모두 같은 사명 그룹으로 현관과 거실 채광 방향을 함께 맞추기 매우 좋습니다.',
    coupleDiffDesc: '현관은 1인 기준으로, 안방·주방·서재는 2인의 길방으로 보완해 이상적인 균형을 만듭니다.',
    goodDirsTitle: '우선 추천 4대 길방',
    badDirsTitle: '피해야 할 4방위 (욕실·수납·주방 좌향 활용)',
    clickDirHint: '방향을 클릭하면 나침반이 회전하며 상세 분석이 표시됩니다',
    dirCheckEyebrow: '방향 진단 & 건축적 보완 솔루션',
    houseFacingPrefix: '선택 방향 분석:',
    statusGreat: '대길 — 최상',
    statusGood: '길방 — 적합',
    statusMixed: '부부 균형 보완',
    statusRemedy: '가벼운 보완 권장',
    statusRemedyStrong: '건축적 보완 설계 권장',
    zoningEyebrow: '공간 조닝',
    zoningTitle: '팔택 기준 건축 공간 배치 가이드',
    zoneDoor: '현관 & 메인 파사드',
    zoneDoorDesc: '자연 채광과 맞통풍을 극대화해 거실의 활력을 높입니다.',
    zoneKitchen: '주방 (좌흉향길)',
    sitAt: '위치',
    faceTo: '바라봄',
    zoneKitchenDesc: '조리대는 흉방에 두고 길방을 바라보도록 배치해 균형을 잡습니다.',
    zoneBedroom: '안방 & 침대 헤드',
    zoneBedroomDesc: '천의(건강) 방위로 깊은 수면과 회복을 돕습니다.',
    zoneBedroomCoupleDesc: '안방 침대 방향을 2인의 천의 길방으로 맞추어 부부 균형을 완성합니다.',
    zoneStudy: '서재 & 홈오피스',
    zoneStudyDesc: '명쾌한 집중력과 가족의 화목을 지켜줍니다.',
    paletteEyebrow: '인테리어 컬러 & 자재',
    paletteTitle: '오행 맞춤 컬러 팔레트 & 마감재',
    bridgePrefix: '두 분의 오행을 잇는 중화 요소:',
    bridgeSuffix: '공간 전체에 차분한 조화를 만듭니다.',
    materialsLabel: '추천 마감 자재',
    avoidLabel: '절제할 색상 톤',
    yearCheckEyebrow: '착공 연도 진단',
    yearCheckTitle: '건축·리모델링 연도 확인:',
    nextGoodYears: '가장 가까운 길년',
    lunarAgeUnit: '세',
    yearGreat: '건축 길년',
    yearCaution: '신중 검토',
    tamTai: '삼재',
    kimLau: '김루',
    hoangOc: '황옥',
    clear: '양호 (길)',
    violated: '삼재 해당',
    suggestedEyebrow: 'PH_47 추천 사례',
    suggestedTitle: '공간의 조화를 담은 프로젝트',
    viewCouple: '부부 종합',
    person1: '1인',
    person2: '2인',
    compassTitle: '건축 팔택 인터랙티브 나침반',
    legendGood: '길방',
    legendMixed: '1/2 적합',
    legendBad: '보완/설비',
    compassHint: '나침반의 각 방위를 눌러 즉시 건축 솔루션을 확인하세요.',
    mixedGroupShort: '동·서 균형',
  },
  ja: {
    modeSolo: 'お一人様（施主）',
    modeCouple: 'ご夫婦・カップル',
    instantBadge: '八宅風水リアルタイム診断',
    person1Solo: '施主様情報',
    person1Couple: '1人目（主世帯主）',
    person2Couple: '2人目（パートナー）',
    siteParams: '物件方位・建築予定年',
    birthYear: '生まれ年（西暦）',
    gender: '性別',
    male: '男性',
    female: '女性',
    existingHouseDir: 'ご検討中の方位（任意）',
    autoBestDir: '最良の吉方位を自動選択',
    buildYear: '建築・リノベ予定年',
    profileTag: '本命・五行プロフィール',
    ownerLabel: '施主様',
    napAm: '納音五行',
    kuaPalace: '本命卦（八宅）',
    harmonyScore: '調和度',
    sameGroupBadge: '同一グループ — 共通の吉方位を選びやすい相性',
    diffGroupBadge: '東・西グループ補完 — 間取りゾーニングで調和',
    coupleSameDesc: 'お二人とも同じ四命グループのため、玄関やリビングの最適な向きを無理なく共有できます。',
    coupleDiffDesc: '玄関は1人目に合わせて計画し、主寝室・キッチン・書斎で2人目の吉方位を取り入れます。',
    goodDirsTitle: '優先すべき4つの吉方位',
    badDirsTitle: '控えたい4方位（収納・水回り・キッチン配置に適す）',
    clickDirHint: '方位をタップして羅盤と詳細を確認',
    dirCheckEyebrow: '方位診断＆建築的バランス提案',
    houseFacingPrefix: '選択方位の診断：',
    statusGreat: '大吉 — 最適',
    statusGood: '吉方位 — 良好',
    statusMixed: '夫婦バランス調整',
    statusRemedy: '軽微な調整推奨',
    statusRemedyStrong: '間取りでの調整推奨',
    zoningEyebrow: '空間ゾーニング',
    zoningTitle: '八宅に基づく建築レイアウト指針',
    zoneDoor: '玄関・ファサード',
    zoneDoorDesc: '自然光と心地よい風を招き入れ、住まいの中心を整えます。',
    zoneKitchen: 'キッチン（坐凶向吉）',
    sitAt: '配置',
    faceTo: '向き',
    zoneKitchenDesc: '設備ゾーンを穏やかに収め、吉方位を向く構成にします。',
    zoneBedroom: '主寝室・ベッド方位',
    zoneBedroomDesc: '健康運を養う天医方位で深い安眠をサポートします。',
    zoneBedroomCoupleDesc: '主寝室を2人目の天医方位に合わせ、お二人の調和を図ります。',
    zoneStudy: '書斎・ワークスペース',
    zoneStudyDesc: '集中力と穏やかな家族の絆を育みます。',
    paletteEyebrow: '内装カラー＆マテリアル',
    paletteTitle: '五行に調和する建築カラーと素材提案',
    bridgePrefix: 'お二人の五行を繋ぐ調和エレメント：',
    bridgeSuffix: '空間全体を穏やかにまとめます。',
    materialsLabel: 'おすすめ建築素材',
    avoidLabel: '控えめにしたい色調',
    yearCheckEyebrow: '着工・建築年チェック',
    yearCheckTitle: '建築予定年の吉凶診断：',
    nextGoodYears: '直近の吉年',
    lunarAgeUnit: '数え年',
    yearGreat: '建築に好適',
    yearCaution: '要検討',
    tamTai: '三災',
    kimLau: '金楼',
    hoangOc: '荒屋',
    clear: '問題なし（吉）',
    violated: '三災期間',
    suggestedEyebrow: 'PH_47 事例ピックアップ',
    suggestedTitle: '調和の取れた建築デザイン事例',
    viewCouple: 'カップル統合',
    person1: '1人目',
    person2: '2人目',
    compassTitle: '建築八宅インタラクティブ方位盤',
    legendGood: '吉方位',
    legendMixed: '1/2適合',
    legendBad: '調整・設備',
    compassHint: '方位盤の各方向をクリックすると建築的な対策が表示されます。',
    mixedGroupShort: '東西バランス',
  },
  de: {
    modeSolo: 'Einzelperson',
    modeCouple: 'Paar (2 Personen)',
    instantBadge: 'Sofortige Acht-Häuser-Berechnung',
    person1Solo: 'Bauherr-Profil',
    person1Couple: 'Person 1 (Hauptbewohner)',
    person2Couple: 'Person 2 (Partner)',
    siteParams: 'Hausrichtung & Baujahr',
    birthYear: 'Geburtsjahr',
    gender: 'Geschlecht',
    male: 'Männlich',
    female: 'Weiblich',
    existingHouseDir: 'Vorhandene Hausrichtung (Optional)',
    autoBestDir: 'Beste Richtung automatisch',
    buildYear: 'Geplantes Bau- / Umbaujahr',
    profileTag: 'FENG-SHUI-PROFIL',
    ownerLabel: 'Bauherr',
    napAm: 'Fünf-Elemente-Essenz',
    kuaPalace: 'Kua-Trigramm & Gruppe',
    harmonyScore: 'Harmonie',
    sameGroupBadge: 'Gleiche Gruppe — ideale gemeinsame Ausrichtung',
    diffGroupBadge: 'Ost/West-Paar — Ausgleich über Raumzonierung',
    coupleSameDesc: 'Beide Partner gehören zur selben Richtungsgruppe — ideal für einen gemeinsamen Glückseingang.',
    coupleDiffDesc: 'Der Haupteingang folgt Person 1; Schlafzimmer, Küche und Arbeitszimmer stärken gezielt Person 2.',
    goodDirsTitle: '4 Günstige Himmelsrichtungen',
    badDirsTitle: '4 Sektoren für Nebenräume, Bad oder Technik',
    clickDirHint: 'Richtung anklicken, um Kompass & Lösungen anzuzeigen',
    dirCheckEyebrow: 'RICHTUNGS-CHECK & ARCHITEKTUR-LÖSUNGEN',
    houseFacingPrefix: 'Analyse für Ausrichtung',
    statusGreat: 'Hervorragend',
    statusGood: 'Günstig',
    statusMixed: 'Paar-Ausgleich',
    statusRemedy: 'Leichter Ausgleich sinnvoll',
    statusRemedyStrong: 'Architektur-Ausgleich empfohlen',
    zoningEyebrow: 'RAUMZONIERUNG',
    zoningTitle: 'Architektonische Grundriss-Empfehlung',
    zoneDoor: 'Haupteingang & Fassade',
    zoneDoorDesc: 'Fördert Tageslicht, natürliche Querlüftung und einen einladenden Empfang.',
    zoneKitchen: 'Küche (Ausbalanciert)',
    sitAt: 'Sektor',
    faceTo: 'Blickrichtung',
    zoneKitchenDesc: 'Funktional im ruhigeren Sektor verankert mit Blick in eine günstige Richtung.',
    zoneBedroom: 'Hauptschlafzimmer & Bett',
    zoneBedroomDesc: 'Nutzt den Gesundheits-Sektor für tiefe Regeneration und ruhigen Schlaf.',
    zoneBedroomCoupleDesc: 'Richtet das Hauptschlafzimmer auf den Gesundheits-Sektor von Person 2 aus.',
    zoneStudy: 'Arbeitszimmer & Rückzugsort',
    zoneStudyDesc: 'Unterstützt Klarheit, Fokus und anhaltende familiäre Harmonie.',
    paletteEyebrow: 'MATERIALITÄT & FARBKONZEPT',
    paletteTitle: 'Elementgerechte Farben & Materialien',
    bridgePrefix: 'Verbindendes Brücken-Element für das Paar:',
    bridgeSuffix: 'schafft ruhige Balance in jedem Raum.',
    materialsLabel: 'Empfohlene Architektur-Materialien',
    avoidLabel: 'Farbtöne dosiert einsetzen',
    yearCheckEyebrow: 'BAUJAHR-PRÜFUNG',
    yearCheckTitle: 'Baubeginn-Prüfung für',
    nextGoodYears: 'Nächste ideale Jahre',
    lunarAgeUnit: 'Jahre',
    yearGreat: 'Sehr günstiges Jahr',
    yearCaution: 'Sorgfältig abwägen',
    tamTai: 'Tam Tai',
    kimLau: 'Kim Lau',
    hoangOc: 'Hoang Oc',
    clear: 'Günstig (Frei)',
    violated: 'Im Tam-Tai-Zyklus',
    suggestedEyebrow: 'EMPFEHLUNG VON PH_47 DESIGN',
    suggestedTitle: 'Architekturprojekte in räumlicher Balance',
    viewCouple: 'Paar-Ansicht',
    person1: 'Person 1',
    person2: 'Person 2',
    compassTitle: 'Interaktiver Architektur-Feng-Shui-Kompass',
    legendGood: 'Günstig',
    legendMixed: '1/2 Passend',
    legendBad: 'Ausgleich / Technik',
    compassHint: 'Klicken Sie direkt auf eine Richtung im Kompass für Details.',
    mixedGroupShort: 'Ost · West Balance',
  },
}

const ui = computed(() => FS_UI[lang.value] || FS_UI.vi)

const compassLabels = computed(() => ({
  viewCouple: ui.value.viewCouple,
  person1: ui.value.person1,
  person2: ui.value.person2,
  compassTitle: ui.value.compassTitle,
  legendGood: ui.value.legendGood,
  legendMixed: ui.value.legendMixed,
  legendBad: ui.value.legendBad,
  compassHint: ui.value.compassHint,
  harmonyScore: ui.value.harmonyScore,
  mixedGroupShort: ui.value.mixedGroupShort,
}))

const houseStatusLabel = computed(() => {
  const s = houseEval.value?.status
  if (s === 'great') return ui.value.statusGreat
  if (s === 'good') return ui.value.statusGood
  if (s === 'mixed') return ui.value.statusMixed
  if (s === 'remedy-strong') return ui.value.statusRemedyStrong
  return ui.value.statusRemedy
})

const coupleYearAdvice = computed(() => {
  if (mode.value !== 'couple' || !buildCheck2.value) return ''
  const c1 = buildCheck1.value.isGreat
  const c2 = buildCheck2.value.isGreat
  if (c1 && c2) {
    return pickLang({
      vi: `Năm ${safeBuildYear.value} cả hai tuổi (${profile1.value.year} & ${profile2.value.year}) đều rất đẹp, không phạm Tam Tai – Kim Lâu – Hoang Ốc. Rất thuận lợi khởi công xây mới hoặc cải tạo lớn.`,
      en: `In ${safeBuildYear.value}, both partners (${profile1.value.year} & ${profile2.value.year}) enjoy an auspicious window — ideal to break ground or renovate.`,
      zh: `${safeBuildYear.value}年夫妻双方年龄俱佳，非常适合动土建房或全面翻新。`,
      ko: `${safeBuildYear.value}년은 두 분 모두 건축 길년에 해당해 신축·리모델링 착공에 매우 좋습니다.`,
      ja: `${safeBuildYear.value}年はお二人とも良好な吉年にあたり、新築・リノベーションに最適です。`,
      de: `${safeBuildYear.value} ist für beide Partner ein sehr günstiges Jahr für Neubau oder Sanierung.`,
    }, lang.value)
  }
  if (!c1 && c2) {
    return pickLang({
      vi: `Năm ${safeBuildYear.value} tuổi Người 1 (${profile1.value.year}) nên cẩn trọng, nhưng tuổi Người 2 (${profile2.value.year}) lại RẤT ĐẸP — hoàn toàn có thể ưu tiên tuổi Người 2 đứng lễ động thổ hoặc làm nhà trong năm này.`,
      en: `While ${profile1.value.year} has minor cautions in ${safeBuildYear.value}, Partner 2 (${profile2.value.year}) has an ideal year — you can comfortably proceed under Partner 2's profile.`,
      zh: `${safeBuildYear.value}年第一位略需注意，但第二位（${profile2.value.year}）正值大吉之年，可优先以第二位为主导动土。`,
      ko: `${safeBuildYear.value}년은 1인보다 2인(${profile2.value.year})이 매우 좋은 길년이므로 2인 기준으로 진행하시면 유리합니다.`,
      ja: `${safeBuildYear.value}年は2人目（${profile2.value.year}）が非常に良い吉年のため、2人目を基準に進めると安心です。`,
      de: `Im Jahr ${safeBuildYear.value} hat Person 2 (${profile2.value.year}) ein ideales Baujahr — Sie können das Projekt bestens darüber abstimmen.`,
    }, lang.value)
  }
  if (c1 && !c2) {
    return pickLang({
      vi: `Năm ${safeBuildYear.value} tuổi Người 1 (${profile1.value.year}) RẤT ĐẸP — thuận lợi để gia chủ chính đứng tuổi khởi công xây dựng.`,
      en: `Partner 1 (${profile1.value.year}) has an ideal auspicious year in ${safeBuildYear.value} — great for leading the groundbreaking.`,
      zh: `${safeBuildYear.value}年第一位（${profile1.value.year}）正值吉年，非常适合由主户主主导动土。`,
      ko: `${safeBuildYear.value}년은 1인(${profile1.value.year})이 매우 좋은 길년이므로 주 거주자 기준으로 착공하시면 좋습니다.`,
      ja: `${safeBuildYear.value}年は1人目（${profile1.value.year}）が吉年にあたり、スムーズに着工できます。`,
      de: `Person 1 (${profile1.value.year}) hat ${safeBuildYear.value} ein ideales Baujahr für den Projektstart.`,
    }, lang.value)
  }
  return pickLang({
    vi: `Năm ${safeBuildYear.value} cả hai tuổi đều có điểm cần lưu ý. Bạn có thể khảo sát – thiết kế hồ sơ bản vẽ kỹ thuật trước trong năm nay và khởi công vào năm đẹp gần nhất (${suggestedGoodYears.value.join(', ')}).`,
    en: `Both profiles have minor cautions in ${safeBuildYear.value}. Consider completing architectural drawings now and breaking ground in ${suggestedGoodYears.value.join(', ')}.`,
    zh: `${safeBuildYear.value}年双方均有需留意的年份因素，建议今年先完成建筑与室内施工图设计，择吉年（${suggestedGoodYears.value.join('、')}）动土。`,
    ko: `${safeBuildYear.value}년은 두 분 모두 신중한 해입니다. 올해 설계 도면을 완성하고 가장 가까운 길년(${suggestedGoodYears.value.join(', ')})에 착공하시는 것을 권장합니다.`,
    ja: `${safeBuildYear.value}年は慎重な年にあたります。本年は基本設計・実施設計を進め、直近の吉年（${suggestedGoodYears.value.join('・')}）に着工する計画がおすすめです。`,
    de: `In ${safeBuildYear.value} empfiehlt sich zunächst die sorgfältige Entwurfs- & Werkplanung und der Baustart in ${suggestedGoodYears.value.join(', ')}.`,
  }, lang.value)
})

function requestFengShuiConsult() {
  const dirText = houseEval.value ? `${houseEval.value.dirLabel} (${houseEval.value.p1Star.starShort})` : primaryRecommendedDir.value.dirLabel
  const subject =
    mode.value === 'couple' && profile2.value
      ? `Tư vấn mặt bằng Phong thủy Cặp đôi (${profile1.value.year} ${profile1.value.trigram} & ${profile2.value.year} ${profile2.value.trigram}) — Hướng ${dirText} · Năm ${safeBuildYear.value}`
      : `Tư vấn mặt bằng Phong thủy (${profile1.value.year} ${profile1.value.canChi} · ${profile1.value.trigram} ${profile1.value.groupLabel}) — Hướng ${dirText} · Năm ${safeBuildYear.value}`
  openConsultation(subject)
}

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  applyPageHead({
    title: pg.value.seoTitle || pg.value.title,
    description: pg.value.seoDescription || pg.value.subtitle,
    basePath: '/phong-thuy',
    lang: lang.value,
    settings: store.settings,
    jsonLd: buildFengShuiJsonLd(pg.value, store.settings, origin, lang.value),
  })
})
</script>

<style scoped>
.fs-control-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-md);
  padding: 22px 24px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 28px;
}

.fs-mode-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
}

.fs-mode-tabs {
  display: inline-flex;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  padding: 4px;
  gap: 4px;
}

.fs-mode-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.24s ease;
}

.fs-mode-btn.is-active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  box-shadow: 0 6px 16px rgba(13, 22, 34, 0.16);
}

.fs-instant-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--taupe);
}

.fs-inputs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.fs-inputs-grid.is-couple {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.fs-person-box {
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
}

.fs-person-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 0.84rem;
  color: var(--navy);
}

.fs-step-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  font-size: 0.7rem;
  font-weight: 800;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.fs-step-dot--bronze {
  background: var(--bronze-grad);
  color: #fff;
}

.fs-step-dot--soft {
  background: var(--bg-greige-soft);
  color: var(--taupe);
}

.fs-person-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 10px;
}

.gender-toggle {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 3px;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  height: 44px;
}

.gender-toggle button {
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.gender-toggle button.is-active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
}

/* Main Split */
.fs-main-grid {
  display: grid;
  grid-template-columns: minmax(320px, 0.92fr) minmax(0, 1.18fr);
  gap: 26px;
  align-items: start;
  margin-bottom: 28px;
}

.fs-compass-col,
.fs-summary-col {
  min-width: 0;
}

.fs-profiles-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
  margin-bottom: 16px;
}

.fs-profiles-row.is-couple {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.fs-profile-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 18px 18px 16px;
  box-shadow: var(--shadow-sm);
}

.fs-card-tag {
  display: inline-block;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--taupe);
  margin-bottom: 6px;
}

.fs-card-tag--bronze {
  color: var(--bronze);
}

.fs-profile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.fs-profile-top h3 {
  font-size: 1.24rem;
  color: var(--navy);
}

.fs-el-pill {
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  font-size: 0.72rem;
  font-weight: 700;
  flex-shrink: 0;
}

.fs-meta-list {
  margin: 0;
  display: grid;
  gap: 8px;
  font-size: 0.84rem;
}

.fs-meta-list > div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding-top: 7px;
  border-top: 1px solid var(--border);
}

.fs-meta-list dt {
  color: var(--ink-subtle);
}

.fs-meta-list dd {
  margin: 0;
  color: var(--navy);
  text-align: right;
  font-weight: 500;
}

.fs-couple-banner {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px 18px;
  margin-bottom: 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-left: 3.5px solid var(--bronze);
  border-radius: var(--radius-md);
}

.fs-couple-score {
  min-width: 78px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--band-dark);
  color: var(--ink-on-dark);
  text-align: center;
  flex-shrink: 0;
}

.fs-couple-score strong {
  display: block;
  font-size: 1.45rem;
  font-weight: 800;
  color: var(--bronze-bright);
  line-height: 1.1;
}

.fs-couple-score span {
  font-size: 0.66rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-on-dark-muted);
}

.fs-couple-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}

.fs-couple-body p {
  margin: 0;
  font-size: 0.84rem;
  color: var(--ink-muted);
  line-height: 1.55;
}

.fs-dirs-block {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 18px 20px;
  box-shadow: var(--shadow-sm);
}

.fs-dirs-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.fs-dirs-head h4,
.fs-bad-heading {
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--navy);
}

.fs-dirs-head small {
  font-size: 0.75rem;
  color: var(--ink-subtle);
}

.fs-dirs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.fs-dir-chip {
  text-align: left;
  padding: 12px 13px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-cream);
  cursor: pointer;
  transition: all 0.2s ease;
}

.fs-dir-chip:hover,
.fs-dir-chip.is-selected {
  border-color: var(--bronze);
  background: var(--bg-surface);
  box-shadow: 0 6px 18px rgba(184, 142, 92, 0.16);
  transform: translateY(-1px);
}

.fs-dir-chip__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
}

.fs-dir-chip__top strong {
  font-size: 0.92rem;
  color: var(--navy);
}

.fs-star-badge {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(31, 122, 74, 0.14);
  color: #1c6b42;
  font-size: 0.7rem;
  font-weight: 700;
}

.fs-dir-chip small {
  display: block;
  font-size: 0.76rem;
  line-height: 1.48;
  color: var(--ink-muted);
}

.fs-bad-heading {
  margin: 16px 0 10px;
  color: var(--ink-muted);
}

.fs-bad-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.fs-bad-pill {
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-cream);
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.fs-bad-pill:hover,
.fs-bad-pill.is-selected {
  border-color: #b45247;
  background: rgba(180, 82, 71, 0.08);
}

.fs-bad-pill strong {
  display: block;
  font-size: 0.8rem;
  color: var(--navy);
}

.fs-bad-pill span {
  font-size: 0.7rem;
  color: #9f3e34;
  font-weight: 600;
}

/* Selected House Remedy Card */
.fs-remedy-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-left: 4px solid var(--bronze);
  border-radius: var(--radius-md);
  padding: 22px 24px;
  margin-bottom: 28px;
  box-shadow: var(--shadow-sm);
}

.fs-remedy-card.is-great,
.fs-remedy-card.is-good {
  border-left-color: #248455;
}

.fs-remedy-card.is-remedy,
.fs-remedy-card.is-remedy-strong {
  border-left-color: #b54c3f;
}

.fs-remedy-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.fs-remedy-head h3 {
  font-size: 1.4rem;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.fs-remedy-tag {
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--bg-cream-alt);
  color: var(--taupe);
}

.fs-stars {
  display: inline-flex;
  gap: 3px;
  color: var(--bronze);
}

.fs-remedy-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 0.84rem;
  color: var(--ink-muted);
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.fs-remedy-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 9px;
}

.fs-remedy-list li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 0.9rem;
  color: var(--ink);
  line-height: 1.6;
}

.fs-remedy-list svg {
  color: var(--bronze);
  flex-shrink: 0;
  margin-top: 4px;
}

/* Zoning + Materiality Split */
.fs-section-split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-bottom: 28px;
}

.fs-panel {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 24px 22px;
  box-shadow: var(--shadow-sm);
  min-width: 0;
}

.fs-panel-title {
  font-size: 1.55rem;
  margin-bottom: 18px;
}

.fs-zoning-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.fs-zone-box {
  padding: 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.fs-zone-num {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 800;
  color: var(--bronze);
  margin-bottom: 4px;
}

.fs-zone-box h4 {
  font-family: var(--font-sans);
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--navy);
  margin-bottom: 4px;
}

.fs-zone-dir {
  display: block;
  font-size: 0.88rem;
  font-weight: 800;
  color: var(--taupe);
  margin-bottom: 6px;
}

.fs-zone-box p {
  margin: 0;
  font-size: 0.78rem;
  color: var(--ink-muted);
  line-height: 1.55;
}

.fs-bridge-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: rgba(184, 142, 92, 0.14);
  border: 1px solid var(--border-bronze);
  font-size: 0.82rem;
  color: var(--navy);
  margin: 0 0 14px;
}

.fs-bridge-note svg {
  color: var(--bronze);
  flex-shrink: 0;
  margin-top: 2px;
}

.fs-swatch-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.fs-swatch-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-cream);
}

.fs-swatch-color {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.14);
  flex-shrink: 0;
}

.fs-swatch-meta {
  min-width: 0;
}

.fs-swatch-meta strong {
  display: block;
  font-size: 0.8rem;
  color: var(--navy);
  line-height: 1.25;
}

.fs-swatch-meta small {
  font-size: 0.7rem;
  color: var(--ink-subtle);
  font-family: ui-monospace, monospace;
}

.fs-mat-box {
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
  margin-bottom: 10px;
}

.fs-mat-box:last-child {
  margin-bottom: 0;
}

.fs-mat-box strong {
  display: block;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--taupe);
  margin-bottom: 4px;
}

.fs-mat-box p {
  margin: 0;
  font-size: 0.84rem;
  color: var(--ink-muted);
  line-height: 1.55;
}

.fs-mat-box--avoid {
  border-style: dashed;
}

/* Build Year Checker */
.fs-year-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 24px 24px;
  margin-bottom: 28px;
  box-shadow: var(--shadow-sm);
}

.fs-year-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.fs-year-picks {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  font-size: 0.8rem;
  color: var(--ink-muted);
}

.fs-year-pill {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.fs-year-pill.is-active,
.fs-year-pill:hover {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--btn-primary-bg);
}

.fs-year-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.fs-year-grid.is-couple {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.fs-year-person {
  padding: 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.fs-year-person__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
  font-size: 0.88rem;
  color: var(--navy);
}

.fs-trifecta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.fs-tri-item {
  padding: 10px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px solid var(--border);
}

.fs-tri-item.is-ok {
  border-top: 2.5px solid #248455;
}

.fs-tri-item.is-bad {
  border-top: 2.5px solid #b54c3f;
}

.fs-tri-item span {
  display: block;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-subtle);
  margin-bottom: 4px;
}

.fs-tri-item strong {
  display: block;
  font-size: 0.79rem;
  line-height: 1.38;
  color: var(--navy);
}

.fs-year-advice {
  margin: 14px 0 0;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: rgba(184, 142, 92, 0.12);
  border: 1px solid var(--border-bronze);
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 0.86rem;
  color: var(--navy);
  line-height: 1.55;
}

.fs-year-advice svg {
  color: var(--bronze);
  flex-shrink: 0;
  margin-top: 3px;
}

/* CTA Band */
.fs-cta-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  padding: 32px 30px;
  border-radius: var(--radius-md);
  background: radial-gradient(circle at 86% 20%, rgba(184, 142, 92, 0.22) 0%, transparent 50%),
    linear-gradient(115deg, var(--band-deep) 0%, var(--band-dark) 100%);
  border: 1px solid var(--border-bronze);
  color: var(--ink-on-dark);
  margin-bottom: 44px;
}

.fs-cta-text {
  max-width: 660px;
}

.fs-cta-text h2 {
  color: var(--ink-on-dark);
  font-size: clamp(1.55rem, 2.8vw, 2.15rem);
  margin-bottom: 8px;
}

.fs-cta-text p {
  margin: 0;
  color: var(--ink-on-dark-muted);
  font-size: 0.92rem;
}

.fs-related-block {
  margin-bottom: 44px;
}

/* FAQ Accordion */
.fs-faq-list {
  display: grid;
  gap: 10px;
}

.fs-faq-item {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 15px 18px;
}

.fs-faq-item summary {
  font-weight: 700;
  font-size: 0.94rem;
  color: var(--navy);
  cursor: pointer;
  list-style: none;
}

.fs-faq-item summary::-webkit-details-marker {
  display: none;
}

.fs-faq-item p {
  margin: 10px 0 0;
  font-size: 0.88rem;
  color: var(--ink-muted);
  line-height: 1.65;
}

@media (max-width: 1024px) {
  .fs-inputs-grid,
  .fs-inputs-grid.is-couple,
  .fs-main-grid,
  .fs-section-split,
  .fs-year-grid.is-couple {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .fs-control-card,
  .fs-panel,
  .fs-year-card,
  .fs-remedy-card,
  .fs-cta-band {
    padding: 18px 16px;
  }
  .fs-profiles-row.is-couple,
  .fs-dirs-grid,
  .fs-zoning-grid,
  .fs-swatch-grid,
  .fs-trifecta,
  .fs-person-fields {
    grid-template-columns: 1fr;
  }
  .fs-bad-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .fs-couple-banner {
    flex-direction: column;
    align-items: flex-start;
  }
  .fs-mode-tabs {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  .fs-mode-btn {
    justify-content: center;
    padding: 9px 10px;
    font-size: 0.78rem;
  }
}
</style>
