import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ckb from './locales/ckb.json'
import en from './locales/en.json'

export type Lang = 'en' | 'ckb'
const KEY = 'df.lang'

function saved(): Lang {
  try { return localStorage.getItem(KEY) === 'ckb' ? 'ckb' : 'en' } catch { return 'en' }
}
function apply(lang: string) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ckb' ? 'rtl' : 'ltr'
  try { localStorage.setItem(KEY, lang) } catch { /* storage blocked */ }
}

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ckb: { translation: ckb } },
  lng: saved(),
  fallbackLng: 'en',
  initAsync: false,
  interpolation: { escapeValue: false }, // React escapes
})
apply(i18n.language)
i18n.on('languageChanged', apply)

export default i18n
