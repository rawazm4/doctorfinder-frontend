import type { ReactNode } from 'react'

/** Dark panel with a heartbeat line. */
export function Hero({ title, text, children, side }: { title: string; text?: string; children?: ReactNode; side?: ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-[1.75rem] bg-ink p-6 text-white sm:p-9">
      <div className="dots absolute inset-0 text-white/[0.07]" aria-hidden />
      <svg aria-hidden viewBox="0 0 600 120" preserveAspectRatio="none" className="absolute end-0 bottom-0 hidden h-24 w-1/2 text-brand/60 sm:block">
        <path d="M0 80h150l14-26 18 52 24-88 22 78 12-16h110l12-20 16 40 18-62 20 42h184" fill="none" stroke="currentColor" strokeWidth="2.500" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute -end-16 -top-20 size-56 rounded-full bg-brand/40" aria-hidden />
      <span className="absolute end-24 -top-6 size-16 rounded-full bg-sun" aria-hidden />
      <div className="relative grid items-center gap-7 lg:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <h1 className="pe-24 text-2xl font-extrabold sm:pe-0 sm:text-4xl">{title}</h1>
          {text && <p className="mt-2 max-w-xl text-white/80">{text}</p>}
          {children}
        </div>
        {side}
      </div>
    </section>
  )
}
