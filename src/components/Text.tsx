import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'

/** Clinic hours such as "9:00 - 17:00" have no letters, so without a fixed direction Kurdish pages reverse them. */
export const Hours = ({ value }: { value: string }) => <bdi dir={/\p{L}/u.test(value) ? 'auto' : 'ltr'}>{value}</bdi>

/** Joins pieces that may be in different scripts, with the comma of the page language. */
export function Joined({ parts }: { parts: string[] }) {
  const { i18n } = useTranslation()
  return <>{parts.filter(Boolean).map((p, i) => <Fragment key={i}>{i > 0 && (i18n.language === 'ckb' ? '، ' : ', ')}<bdi>{p}</bdi></Fragment>)}</>
}
