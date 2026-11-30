import type { TFunction } from 'i18next'
import { ApiError } from '../api/client'

// The backend answers in English and sometimes with database text, so known messages are mapped
// to translations and anything else becomes a general message.
const RULES: [RegExp, string][] = [
  [/(doctor|patient|user|appointment)\b.*not found (with|with id)|not found with id|no associated user/i, 'errors.gone'],
  [/cannot be (re-approved|returned|changed)/i, 'errors.statusChange'],
  [/only patient accounts/i, 'errors.forbidden'],
  [/bad credentials|user not found/i, 'errors.badLogin'],
  [/not verified/i, 'errors.notVerified'],
  [/duplicate entry|already used/i, 'errors.duplicate'],
  [/verification code has expired/i, 'errors.codeExpired'],
  [/invalid verification code/i, 'errors.codeInvalid'],
  [/already verified/i, 'errors.alreadyVerified'],
  [/invalid email/i, 'errors.email'],
  [/mail server|authentication failed|mailsend/i, 'errors.mail'],
  [/invalid or expired token|password_?reset_?token|getPasswordResetToken/i, 'errors.resetCode'],
  [/old password is incorrect/i, 'errors.oldPassword'],
  [/must be different/i, 'errors.samePassword'],
  [/do not match/i, 'errors.passwordMatch'],
  [/already has an appointment/i, 'errors.slotTaken'],
  [/no longer be cancelled/i, 'errors.cannotCancel'],
]

export function errorKey(error: unknown): string {
  if (!(error instanceof ApiError)) return 'errors.general'
  if (error.status === 0) return 'errors.offline'
  const rule = RULES.find(([pattern]) => pattern.test(error.message))
  if (rule) return rule[1]
  if (error.status === 401) return 'errors.session'
  if (error.status === 403) return 'errors.forbidden'
  return 'errors.general'
}

export const errorText = (t: TFunction, error: unknown) => t(errorKey(error))
