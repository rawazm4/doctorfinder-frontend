import { useTranslation } from 'react-i18next'
import { useSession } from '../../auth/useSession'
import { PasswordForm } from '../../components/PasswordForm'
import { Card } from '../../components/ui'

export function Account() {
  const { t } = useTranslation()
  const { email } = useSession()
  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold">{t('nav.account')}</h1>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <p className="text-sm text-ink-soft">{t('doctorArea.signedInAs')}</p>
          <p className="font-bold break-all"><bdi dir="ltr">{email}</bdi></p>
          <p className="mt-4 text-sm text-ink-soft">{t('doctorArea.details')}</p>
        </Card>
        <PasswordForm />
      </div>
    </>
  )
}
