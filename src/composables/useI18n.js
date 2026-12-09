import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSiteStore } from '../services/cmsService.js'
import {
  DEFAULT_LANG,
  SUPPORTED_LANGS,
  LANG_META,
  LANG_LIST,
  normalizeLang,
  extractLangAndPath,
  localizePath,
  pickLocalized,
  tUi,
  getLocalizedPageContent,
  getResolvedPricingConfig,
} from '../../shared/i18n.js'

export function useI18n() {
  const route = useRoute()
  const router = useRouter()
  const store = useSiteStore()

  const lang = computed(() => {
    if (route.params?.lang) return normalizeLang(route.params.lang)
    return extractLangAndPath(route.path || '/').lang
  })

  const langMeta = computed(() => LANG_META[lang.value] || LANG_META[DEFAULT_LANG])
  const basePath = computed(() => extractLangAndPath(route.path || '/').basePath)

  const pageContent = computed(() => getLocalizedPageContent(store.settings, lang.value))
  const pricingConfig = computed(() => getResolvedPricingConfig(store.settings))

  function t(key) {
    return tUi(lang.value, key)
  }

  function lp(path = '/') {
    return localizePath(path, lang.value)
  }

  function field(entity, key) {
    return pickLocalized(entity, key, lang.value)
  }

  function switchLang(targetLang) {
    const target = normalizeLang(targetLang)
    const nextPath = localizePath(route.path || '/', target)
    if (nextPath === route.path) return
    router.push({
      path: nextPath,
      query: route.query,
      hash: route.hash,
    })
  }

  return {
    lang,
    langMeta,
    basePath,
    pageContent,
    pricingConfig,
    t,
    lp,
    field,
    switchLang,
    LANG_LIST,
    LANG_META,
    SUPPORTED_LANGS,
    DEFAULT_LANG,
  }
}
