import { fail, ok } from '../utils/response.js'
import { changePasswordSchema, twoFactorSchema } from '../validators/securityValidators.js'
import {
  changeUserPassword,
  getActiveSessions,
  getSecuritySettings,
  revokeAllSessions,
  revokeSession,
  toggleTwoFactor,
} from '../services/securityService.js'

export async function getSecurity(req, res) {
  const [security, activeSessions] = await Promise.all([
    getSecuritySettings(req.user.id),
    getActiveSessions(req.user.id),
  ])

  return ok(
    res,
    {
      ...security?.toObject?.(),
      activeSessions,
    },
    'Security settings loaded.',
  )
}

export async function listSecuritySessions(req, res) {
  const activeSessions = await getActiveSessions(req.user.id)
  return ok(res, activeSessions, 'Active sessions loaded.')
}

export async function updateSecurity(req, res) {
  const parsed = twoFactorSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid 2FA payload.', parsed.error.flatten())
  }

  const security = await toggleTwoFactor(req.user.id, parsed.data.twoFactorEnabled, req)
  return ok(res, security, 'Two-factor authentication updated.')
}

export async function changePassword(req, res) {
  const parsed = changePasswordSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid password payload.', parsed.error.flatten())
  }

  try {
    const result = await changeUserPassword(
      req.user.id,
      parsed.data.currentPassword,
      parsed.data.newPassword,
      req,
    )
    return ok(res, result, 'Password changed successfully.')
  } catch (error) {
    return fail(res, error.statusCode || 500, error.message || 'Could not change password.')
  }
}

export async function logoutAllDevices(req, res) {
  const result = await revokeAllSessions(req.user.id, req)
  return ok(res, result, 'Logged out from all devices.')
}

export async function removeSession(req, res) {
  try {
    await revokeSession(req.user.id, req.params.id, req)
    return ok(res, { removed: true }, 'Session removed.')
  } catch (error) {
    return fail(res, error.statusCode || 500, error.message || 'Could not remove session.')
  }
}
