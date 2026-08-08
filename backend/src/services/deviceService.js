import { UserSession } from '../models/UserSession.js'
import { getClientMeta } from './authService.js'
import { revokeAllSessions, revokeSession } from './securityService.js'

export async function listUserDevices(userId, currentSessionId, { page = 1, limit = 10 } = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50)
  const safePage = Math.max(Number(page) || 1, 1)
  const skip = (safePage - 1) * safeLimit
  const query = { userId, isActive: true }

  const [total, items] = await Promise.all([
    UserSession.countDocuments(query),
    UserSession.find(query).sort({ lastActiveAt: -1 }).skip(skip).limit(safeLimit).lean(),
  ])

  return {
    items: items.map((session) => ({
      id: session._id.toString(),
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
      isCurrentDevice: Boolean(currentSessionId && session.sessionId === currentSessionId),
      currentDevice: Boolean(currentSessionId && session.sessionId === currentSessionId),
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    })),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
  }
}

export async function revokeUserDevice(userId, deviceId, req) {
  return revokeSession(userId, deviceId, req)
}

export async function logoutUserFromAllDevices(userId, req) {
  return revokeAllSessions(userId, req)
}
