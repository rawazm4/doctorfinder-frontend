import { Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function LanguageSwitch({ light = false }: { light?: boolean }) {
  const { i18n } = useTranslation()
  const next = i18n.language === 'ckb' ? 'en' : 'ckb'
  return (
    <button type="button" lang={next} onClick={() => void i18n.changeLanguage(next)}
      className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold ${light ? 'text-white hover:bg-white/10' : 'hover:bg-brand-soft'}`}>
      <Languages className="size-4" aria-hidden />{next === 'ckb' ? 'کوردی' : 'English'}
    </button>
  )
}
