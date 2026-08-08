import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { UserSession } from '../models/UserSession.js'
import { SecuritySetting } from '../models/SecuritySetting.js'
import { PrivacySetting } from '../models/PrivacySetting.js'
import { logActivity } from './activityService.js'

function getEnvNumber(name, fallback) {
  const value = Number(process.env[name])
  return Number.isFinite(value) && value > 0 ? value : fallback
}

export function serializeUser(user) {
  if (!user) {
    return null
  }

  return {
    id: user._id?.toString?.() ?? user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    dob: user.dob,
    profilePicture: user.profilePicture,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export function serializeSession(session) {
  if (!session) {
    return null
  }

  return {
    id: session._id?.toString?.() ?? session.id,
    sessionId: session.sessionId,
    deviceName: session.deviceName,
    browser: session.browser,
    operatingSystem: session.operatingSystem,
    os: session.operatingSystem,
    ipAddress: session.ipAddress,
    loginAt: session.loginAt,
    lastActiveAt: session.lastActiveAt,
    isActive: session.isActive,
    active: session.isActive,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  }
}

export function getClientMeta(req) {
  const userAgent = req.headers['user-agent'] || 'Unknown Browser'
  const browser = userAgent.includes('Chrome')
    ? 'Chrome'
    : userAgent.includes('Safari')
      ? 'Safari'
      : userAgent.includes('Firefox')
        ? 'Firefox'
        : 'Browser'

  return {
    deviceName: req.headers['x-device-name'] || 'Web Browser',
    browser,
    operatingSystem: req.headers['x-device-os'] || 'Unknown OS',
    ipAddress:
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      '127.0.0.1',
  }
}

export function signAuthToken(userId, sessionId) {
  return jwt.sign(
    {
      userId: userId.toString(),
      sessionId,
    },
    process.env.JWT_SECRET || 'meta_accounts_center_dev_secret',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    },
  )
}

export async function createSessionAndToken(user, req, { actionType = 'LOGIN', description = 'Signed in successfully' } = {}) {
  const meta = getClientMeta(req)
  const sessionId = crypto.randomUUID()

  const session = await UserSession.create({
    userId: user._id,
    sessionId,
    deviceName: meta.deviceName,
    browser: meta.browser,
    operatingSystem: meta.operatingSystem,
    ipAddress: meta.ipAddress,
    loginAt: new Date(),
    lastActiveAt: new Date(),
    isActive: true,
  })

  if (actionType && description) {
    await logActivity(user._id, actionType, description, meta)
  }

  return {
    token: signAuthToken(user._id, sessionId),
    session: serializeSession(session),
  }
}

export async function createDefaultAccountSettings(userId) {
  await Promise.all([
    SecuritySetting.create({
      userId,
      twoFactorEnabled: false,
      passwordChangedAt: new Date(),
    }),
    PrivacySetting.create({
      userId,
      profileVisibility: 'friends',
      emailVisibility: 'private',
      phoneVisibility: 'private',
      personalizedAds: false,
      dataSharing: false,
    }),
  ])
}

export function createPasswordResetToken() {
  const rawToken = crypto.randomBytes(32).toString('hex')
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
  const expiresMinutes = getEnvNumber('RESET_PASSWORD_TOKEN_EXPIRES_MINUTES', 15)
  const expiresAt = new Date(Date.now() + expiresMinutes * 60 * 1000)

  return {
    rawToken,
    tokenHash,
    expiresAt,
  }
}
