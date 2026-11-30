import { Search } from 'lucide-react'

export const SearchBox = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="relative block w-full sm:max-w-md">
    <span className="sr-only">{label}</span>
    <Search className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
    <input type="search" value={value} placeholder={label} onChange={(e) => onChange(e.target.value)} className="min-h-11 w-full rounded-xl bg-white ps-10 pe-4 text-base ring-1 ring-line ring-inset" />
  </label>
)
export const matches = (query: string, ...texts: (string | null | undefined)[]) =>
  query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => texts.some((x) => x?.toLowerCase().includes(word)))
