export const Brand = ({ light = false }: { light?: boolean }) => (
  <span className={`inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`} dir="ltr">
    <img src="/favicon.svg" alt="" className="size-9" />DoctorFinder
  </span>
)
