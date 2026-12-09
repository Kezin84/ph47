<template>
  <div class="compass-card">
    <div v-if="isCouple" class="compass-mode-bar">
      <button
        type="button"
        class="cm-pill"
        :class="{ 'is-active': viewMode === 'couple' }"
        @click="$emit('update:viewMode', 'couple')"
      >
        {{ labels.viewCouple }}
      </button>
      <button
        type="button"
        class="cm-pill"
        :class="{ 'is-active': viewMode === 'p1' }"
        @click="$emit('update:viewMode', 'p1')"
      >
        {{ labels.person1 }} ({{ p1.birthYear || p1.year }})
      </button>
      <button
        type="button"
        class="cm-pill"
        :class="{ 'is-active': viewMode === 'p2' }"
        @click="$emit('update:viewMode', 'p2')"
      >
        {{ labels.person2 }} ({{ p2.birthYear || p2.year }})
      </button>
    </div>

    <div class="compass-svg-wrap">
      <svg viewBox="0 0 420 420" class="compass-svg" role="img" :aria-label="labels.compassTitle">
        <defs>
          <radialGradient id="ph47CompassBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#19283c" />
            <stop offset="68%" stop-color="#0f1927" />
            <stop offset="100%" stop-color="#09101a" />
          </radialGradient>
          <linearGradient id="ph47BronzeStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f0d5a8" />
            <stop offset="50%" stop-color="#c89d68" />
            <stop offset="100%" stop-color="#8b653c" />
          </linearGradient>
        </defs>

        <!-- Outer Architectural Plate -->
        <circle cx="210" cy="210" r="204" fill="url(#ph47CompassBg)" stroke="url(#ph47BronzeStroke)" stroke-width="1.6" />
        <circle cx="210" cy="210" r="190" fill="none" stroke="rgba(212,176,130,0.22)" stroke-width="0.8" />

        <!-- 72 Degree Ticks -->
        <g class="compass-ticks">
          <line
            v-for="tick in ticks"
            :key="tick.deg"
            :x1="tick.x1"
            :y1="tick.y1"
            :x2="tick.x2"
            :y2="tick.y2"
            :stroke="tick.major ? 'rgba(229,201,159,0.75)' : 'rgba(212,176,130,0.26)'"
            :stroke-width="tick.major ? 1.4 : 0.8"
          />
        </g>

        <!-- 8 Interactive Bát Trạch Wedges -->
        <g>
          <g
            v-for="sector in sectors"
            :key="sector.key"
            class="compass-sector"
            :class="{
              'is-selected': selectedDir === sector.key,
              'is-great': sector.tier === 'great',
              'is-good': sector.tier === 'good',
              'is-mixed': sector.tier === 'mixed',
              'is-bad': sector.tier === 'bad',
            }"
            @click="$emit('selectDir', sector.key)"
          >
            <path :d="sector.path" class="sector-wedge" />
            <text
              :x="sector.dirPos.x"
              :y="sector.dirPos.y"
              text-anchor="middle"
              dominant-baseline="central"
              class="sector-dir-lbl"
            >
              {{ sector.dirShort }}
            </text>
            <text
              :x="sector.starPos.x"
              :y="sector.starPos.y"
              text-anchor="middle"
              dominant-baseline="central"
              class="sector-star-lbl"
            >
              {{ sector.subText }}
            </text>
          </g>
        </g>

        <!-- Concentric Architectural Rings -->
        <circle cx="210" cy="210" r="146" fill="none" stroke="rgba(212,176,130,0.22)" stroke-width="0.9" stroke-dasharray="3 4" />
        <circle cx="210" cy="210" r="76" fill="none" stroke="url(#ph47BronzeStroke)" stroke-width="1.2" opacity="0.7" />

        <!-- Smooth Rotating Brass Pointer Needle -->
        <g
          class="compass-needle"
          :style="{ transform: `rotate(${needleAngle}deg)` }"
        >
          <polygon
            points="210,72 217,210 210,196 203,210"
            fill="url(#ph47BronzeStroke)"
          />
          <polygon
            points="210,340 215,210 210,222 205,210"
            fill="rgba(244,240,232,0.24)"
          />
        </g>

        <!-- Center Core Badge -->
        <circle cx="210" cy="210" r="64" fill="#0d1622" stroke="url(#ph47BronzeStroke)" stroke-width="1.6" />
        <circle cx="210" cy="210" r="56" fill="none" stroke="rgba(212,176,130,0.25)" stroke-width="0.8" />

        <text x="210" y="191" text-anchor="middle" class="core-kicker">
          {{ centerMeta.kicker }}
        </text>
        <text x="210" y="216" text-anchor="middle" class="core-title">
          {{ centerMeta.title }}
        </text>
        <text x="210" y="236" text-anchor="middle" class="core-sub">
          {{ centerMeta.sub }}
        </text>
      </svg>
    </div>

    <div class="compass-legend">
      <span class="leg-item"><i class="leg-dot leg-dot--good"></i> {{ labels.legendGood }}</span>
      <span v-if="isCouple && viewMode === 'couple'" class="leg-item"><i class="leg-dot leg-dot--mixed"></i> {{ labels.legendMixed }}</span>
      <span class="leg-item"><i class="leg-dot leg-dot--bad"></i> {{ labels.legendBad }}</span>
    </div>
    <p class="compass-hint">{{ labels.compassHint }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { DIRECTIONS } from '../../shared/fengShui.js'

const props = defineProps({
  p1: { type: Object, required: true },
  p2: { type: Object, default: null },
  couple: { type: Object, default: null },
  isCouple: { type: Boolean, default: false },
  ownerRole: { type: String, default: 'p1' },
  viewMode: { type: String, default: 'couple' },
  selectedDir: { type: String, default: '' },
  labels: { type: Object, required: true },
})

defineEmits(['selectDir', 'update:viewMode'])

const CX = 210
const CY = 210

function polar(r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: Number((CX + r * Math.cos(rad)).toFixed(2)),
    y: Number((CY + r * Math.sin(rad)).toFixed(2)),
  }
}

function buildWedgePath(rInner, rOuter, startDeg, endDeg) {
  const p1 = polar(rOuter, startDeg)
  const p2 = polar(rOuter, endDeg)
  const p3 = polar(rInner, endDeg)
  const p4 = polar(rInner, startDeg)
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y} Z`
}

const ticks = Array.from({ length: 72 }, (_, i) => {
  const deg = i * 5
  const major = deg % 45 === 0
  const a = polar(191, deg)
  const b = polar(major ? 201 : 197, deg)
  return { deg, major, x1: a.x, y1: a.y, x2: b.x, y2: b.y }
})

const activeProfile = computed(() => {
  if (props.isCouple && props.viewMode === 'p2' && props.p2) return props.p2
  if (props.isCouple && props.viewMode === 'couple' && props.ownerRole === 'p2' && props.p2) return props.p2
  return props.p1
})

const sectors = computed(() => {
  const coupleCombined = props.isCouple && props.viewMode === 'couple' && props.couple
  return DIRECTIONS.map((dir) => {
    const start = dir.angle - 22.5
    const end = dir.angle + 22.5
    const path = buildWedgePath(76, 188, start, end)
    const dirPos = polar(166, dir.angle)
    const starPos = polar(117, dir.angle)

    if (coupleCombined) {
      const cd = props.couple.combinedDirections.find((x) => x.key === dir.key)
      let tier = 'bad'
      let subText = '0/2'
      if (cd?.bothGood) {
        tier = cd.combinedRank >= 6 ? 'great' : 'good'
        subText = '★ 2/2'
      } else if (cd?.oneGood) {
        if (props.ownerRole === 'both') {
          tier = cd.hasSevereClash ? 'bad' : 'mixed'
          subText = cd.hasSevereClash ? '!' : '1/2'
        } else {
          const primaryGood = props.ownerRole === 'p2' ? cd.p2Star?.good : cd.p1Star?.good
          tier = primaryGood ? 'good' : 'mixed'
          subText = primaryGood ? (props.ownerRole === 'p2' ? cd.p2Star.starShort : cd.p1Star.starShort) : '1/2'
        }
      }
      return {
        key: dir.key,
        path,
        dirPos,
        starPos,
        dirShort: cd?.dirShort || dir.key,
        subText,
        tier,
      }
    }

    const dInfo = activeProfile.value.directions.find((x) => x.key === dir.key)
    const tier = !dInfo?.good ? 'bad' : dInfo.rank >= 3 ? 'great' : 'good'
    return {
      key: dir.key,
      path,
      dirPos,
      starPos,
      dirShort: dInfo?.dirShort || dir.key,
      subText: dInfo?.starShort || '',
      tier,
    }
  })
})

const needleAngle = computed(() => {
  const targetKey = props.selectedDir || activeProfile.value?.bestDir?.key || 'N'
  const found = DIRECTIONS.find((d) => d.key === targetKey)
  return found ? found.angle : 0
})

const centerMeta = computed(() => {
  if (props.isCouple && props.viewMode === 'couple' && props.couple) {
    return {
      kicker: props.labels.harmonyScore,
      title: `${props.couple.totalScore}%`,
      sub: props.couple.sameGroup ? props.p1.groupLabel : props.labels.mixedGroupShort,
    }
  }
  const prof = activeProfile.value
  return {
    kicker: prof.elementLabel,
    title: prof.trigram,
    sub: prof.groupLabel,
  }
})
</script>

<style scoped>
.compass-card {
  background: radial-gradient(circle at 50% 0%, rgba(184, 142, 92, 0.14) 0%, transparent 55%),
    linear-gradient(180deg, var(--band-dark) 0%, var(--band-deep) 100%);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-md);
  padding: 24px 20px 20px;
  color: var(--ink-on-dark);
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.compass-mode-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-bottom: 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(212, 176, 130, 0.22);
  border-radius: 999px;
  padding: 4px;
}

.cm-pill {
  padding: 6px 12px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: var(--ink-on-dark-muted);
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.cm-pill.is-active {
  background: var(--bronze-grad);
  color: #fff;
  box-shadow: 0 4px 12px rgba(184, 142, 92, 0.35);
}

.compass-svg-wrap {
  width: 100%;
  max-width: 370px;
}

.compass-svg {
  width: 100%;
  height: auto;
  display: block;
  user-select: none;
}

.compass-sector {
  cursor: pointer;
}

.sector-wedge {
  stroke: rgba(212, 176, 130, 0.24);
  stroke-width: 0.9;
  transition: fill 0.25s ease, stroke 0.25s ease, stroke-width 0.25s ease;
}

.compass-sector.is-great .sector-wedge {
  fill: rgba(42, 136, 94, 0.34);
}

.compass-sector.is-good .sector-wedge {
  fill: rgba(42, 136, 94, 0.2);
}

.compass-sector.is-mixed .sector-wedge {
  fill: rgba(184, 142, 92, 0.24);
}

.compass-sector.is-bad .sector-wedge {
  fill: rgba(146, 56, 48, 0.14);
}

.compass-sector:hover .sector-wedge {
  stroke: rgba(240, 213, 168, 0.75);
  stroke-width: 1.4;
}

.compass-sector.is-selected .sector-wedge {
  stroke: #f0d5a8;
  stroke-width: 2.2;
  fill: rgba(200, 157, 104, 0.38);
}

.sector-dir-lbl {
  font-family: var(--font-sans);
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  fill: #f4f0e8;
  pointer-events: none;
}

.sector-star-lbl {
  font-family: var(--font-sans);
  font-size: 10px;
  font-weight: 600;
  fill: rgba(244, 240, 232, 0.86);
  pointer-events: none;
}

.compass-sector.is-bad .sector-star-lbl {
  fill: rgba(244, 240, 232, 0.56);
}

.compass-sector.is-great .sector-star-lbl,
.compass-sector.is-selected .sector-star-lbl {
  fill: #f6dcb0;
  font-weight: 700;
}

.compass-needle {
  transform-origin: 210px 210px;
  transition: transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}

.core-kicker {
  font-family: var(--font-sans);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  fill: #e5c99f;
}

.core-title {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 600;
  fill: #f4f0e8;
}

.core-sub {
  font-family: var(--font-sans);
  font-size: 9.5px;
  font-weight: 500;
  fill: rgba(244, 240, 232, 0.72);
}

.compass-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  margin-top: 16px;
  font-size: 0.76rem;
  color: var(--ink-on-dark-muted);
}

.leg-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.leg-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}

.leg-dot--good {
  background: #2f9c6b;
}

.leg-dot--mixed {
  background: #c89d68;
}

.leg-dot--bad {
  background: #9f463d;
}

.compass-hint {
  margin: 10px 0 0;
  font-size: 0.76rem;
  text-align: center;
  color: rgba(244, 240, 232, 0.62);
}
</style>
