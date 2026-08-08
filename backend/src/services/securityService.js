import bcrypt from 'bcryptjs'
import { SecuritySetting } from '../models/SecuritySetting.js'
import { User } from '../models/User.js'
import { UserSession } from '../models/UserSession.js'
import { logActivity } from './activityService.js'
import { getClientMeta } from './authService.js'

export async function getSecuritySettings(userId) {
  return SecuritySetting.findOne({ userId })
}

export async function getActiveSessions(userId) {
  return UserSession.find({ userId, isActive: true }).sort({ lastActiveAt: -1 })
}

export async function changeUserPassword(userId, currentPassword, newPassword, req) {
  const user = await User.findById(userId).select('+passwordHash')
  if (!user) {
    const error = new Error('User not found.')
    error.statusCode = 404
    throw error
  }

  const currentMatches = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!currentMatches) {
    const error = new Error('Current password is incorrect.')
    error.statusCode = 400
    throw error
  }

  const samePassword = await bcrypt.compare(newPassword, user.passwordHash)
  if (samePassword) {
    const error = new Error('New password must be different from current password.')
    error.statusCode = 400
    throw error
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10)
  await user.save()

  await SecuritySetting.findOneAndUpdate(
    { userId },
    { passwordChangedAt: new Date() },
    { new: true, upsert: true },
  )

  await logActivity(userId, 'PASSWORD_CHANGED', 'Changed account password', getClientMeta(req))

  return { changed: true }
}

export async function toggleTwoFactor(userId, twoFactorEnabled, req) {
  const security = await SecuritySetting.findOneAndUpdate(
    { userId },
    { twoFactorEnabled },
    { new: true, upsert: true },
  )

  await logActivity(
    userId,
    'TWO_FACTOR_UPDATED',
    twoFactorEnabled ? 'Enabled two-factor authentication' : 'Disabled two-factor authentication',
    getClientMeta(req),
  )

  return security
}

export async function revokeSession(userId, sessionId, req) {
  const session = await UserSession.findOneAndUpdate(
    { _id: sessionId, userId },
    { isActive: false, lastActiveAt: new Date() },
    { new: true },
  )

  if (!session) {
    const error = new Error('Session not found.')
    error.statusCode = 404
    throw error
  }

  await logActivity(userId, 'SESSION_REVOKED', `Logged out device ${session.deviceName}`, getClientMeta(req))
  return session
}

export async function revokeAllSessions(userId, req) {
  const meta = getClientMeta(req)
  await UserSession.updateMany({ userId, isActive: true }, { isActive: false, lastActiveAt: new Date() })
  await logActivity(userId, 'LOGOUT_ALL_DEVICES', 'Logged out from all devices', meta)
  return { success: true }
}
