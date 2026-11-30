import { useTranslation } from 'react-i18next'
import { useSession } from '../../auth/useSession'
import { PasswordForm } from '../../components/PasswordForm'
import { Avatar, Card, PageHead } from '../../components/ui'

export function Account() {
  const { t } = useTranslation()
  const { email } = useSession()
  return (
    <>
      <PageHead title={t('nav.account')} text={t('doctorArea.accountSub')} />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <div className="flex items-center gap-4"><Avatar name={email} /><div className="min-w-0"><p className="text-sm text-ink-soft">{t('doctorArea.signedInAs')}</p>
          <p className="font-bold break-all"><bdi dir="ltr">{email}</bdi></p></div></div>
          <p className="mt-4 text-sm text-ink-soft">{t('doctorArea.details')}</p>
        </Card>
        <PasswordForm />
      </div>
    </>
  )
}
