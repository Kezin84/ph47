<template>
  <span ref="elRef" class="countup-val">{{ displayText }}</span>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  value: { type: [String, Number], default: '' },
  duration: { type: Number, default: 1450 },
  delay: { type: Number, default: 0 },
})

const elRef = ref(null)
const displayText = ref(String(props.value ?? ''))

let obs = null
let rafId = 0
let delayTimer = 0
let hasAnimated = false

/**
 * Parses arbitrary metric strings such as:
 *   "120+" -> [{num: 120}, {text: "+"}]
 *   "08+"  -> [{num: 8, pad: 2}, {text: "+"}]
 *   "100%" -> [{num: 100}, {text: "%"}]
 *   "24/7" -> [{num: 24}, {text: "/"}, {num: 7}]
 *   "1.500+" -> [{num: 1500, sep: "."}, {text: "+"}]
 */
function parseMetricTokens(raw) {
  const str = String(raw ?? '')
  const regex = /(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)/g
  const tokens = []
  let lastIndex = 0
  let match

  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', raw: str.slice(lastIndex, match.index) })
    }
    const tokenStr = match[0]
    let sep = ''
    let decimals = 0
    let decChar = '.'
    let numVal = 0
    let pad = 0

    if (/^\d{1,3}(?:\.\d{3})+$/.test(tokenStr)) {
      sep = '.'
      numVal = parseInt(tokenStr.replace(/\./g, ''), 10)
    } else if (/^\d{1,3}(?:,\d{3})+$/.test(tokenStr)) {
      sep = ','
      numVal = parseInt(tokenStr.replace(/,/g, ''), 10)
    } else if (/^\d+[.,]\d+$/.test(tokenStr)) {
      decChar = tokenStr.includes(',') ? ',' : '.'
      const parts = tokenStr.split(decChar)
      decimals = parts[1].length
      numVal = parseFloat(tokenStr.replace(',', '.'))
    } else {
      numVal = parseInt(tokenStr, 10)
      if (tokenStr.length > 1 && tokenStr.startsWith('0')) {
        pad = tokenStr.length
      }
    }

    tokens.push({ type: 'num', target: numVal, pad, sep, decimals, decChar })
    lastIndex = match.index + tokenStr.length
  }

  if (lastIndex < str.length) {
    tokens.push({ type: 'text', raw: str.slice(lastIndex) })
  }
  return tokens
}

function formatTokenNumber(tok, progress) {
  const easedVal = tok.target * progress
  if (tok.decimals > 0) {
    const fixed = easedVal.toFixed(tok.decimals)
    return tok.decChar === ',' ? fixed.replace('.', ',') : fixed
  }
  const rounded = Math.round(easedVal)
  if (tok.sep) {
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, tok.sep)
  }
  const str = String(rounded)
  return tok.pad > 0 ? str.padStart(tok.pad, '0') : str
}

function renderProgress(tokens, progress) {
  return tokens
    .map((tok) => (tok.type === 'text' ? tok.raw : formatTokenNumber(tok, progress)))
    .join('')
}

function cancelAnim() {
  if (delayTimer) {
    clearTimeout(delayTimer)
    delayTimer = 0
  }
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function startAnimation() {
  cancelAnim()
  const raw = String(props.value ?? '')
  const tokens = parseMetricTokens(raw)
  const hasNumbers = tokens.some((t) => t.type === 'num')

  if (
    !hasNumbers ||
    typeof window === 'undefined' ||
    window.__PH47_PREVIEW_MODE__ ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    displayText.value = raw
    return
  }

  // Never reset down to 0+ (prevents Googlebot or slow mobile devices from seeing "0+ công trình").
  // Instead, perform a subtle editorial roll from 72% -> 100% starting only after the element enters view.
  hasAnimated = true
  const startFloor = 0.72

  const run = () => {
    const start = performance.now()
    const dur = Math.max(380, Math.min(900, Number(props.duration) || 820))

    const tick = (now) => {
      const elapsed = now - start
      const linear = Math.min(1, Math.max(0, elapsed / dur))
      const eased = startFloor + (1 - startFloor) * (1 - Math.pow(1 - linear, 3))
      displayText.value = renderProgress(tokens, eased)
      if (linear < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        displayText.value = raw
        rafId = 0
      }
    }
    rafId = requestAnimationFrame(tick)
  }

  if (props.delay > 0) {
    delayTimer = window.setTimeout(run, props.delay)
  } else {
    run()
  }
}

watch(
  () => props.value,
  (val) => {
    if (typeof window !== 'undefined' && window.__PH47_PREVIEW_MODE__) {
      displayText.value = String(val ?? '')
      return
    }
    if (hasAnimated) {
      startAnimation()
    } else {
      displayText.value = String(val ?? '')
    }
  },
)

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.__PH47_PREVIEW_MODE__ || !('IntersectionObserver' in window)) {
    displayText.value = String(props.value ?? '')
    return
  }

  obs = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        startAnimation()
        obs?.disconnect()
        obs = null
      }
    },
    { threshold: 0.18 },
  )

  if (elRef.value) obs.observe(elRef.value)
})

onUnmounted(() => {
  cancelAnim()
  obs?.disconnect()
})
</script>

<style scoped>
.countup-val {
  display: inline-block;
  font-variant-numeric: lining-nums tabular-nums;
}
</style>
