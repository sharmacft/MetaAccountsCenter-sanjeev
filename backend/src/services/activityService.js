import { ActivityLog } from '../models/ActivityLog.js'

function normalizeMeta(meta = {}) {
  return {
    deviceName: meta.deviceName || 'Web Browser',
    browser: meta.browser || 'Browser',
    ipAddress: meta.ipAddress || '127.0.0.1',
  }
}

export async function logActivity(userId, actionType, description, meta = {}) {
  const payload = normalizeMeta(meta)

  return ActivityLog.create({
    userId,
    actionType,
    description,
    deviceName: payload.deviceName,
    browser: payload.browser,
    ipAddress: payload.ipAddress,
  })
}

const SUPPORTED_ACTION_TYPES = [
  'LOGIN',
  'LOGOUT',
  'PASSWORD_CHANGED',
  'PROFILE_UPDATED',
  'ACCOUNT_CONNECTED',
  'ACCOUNT_REMOVED',
  'PRIVACY_UPDATED',
  'SESSION_REVOKED',
  'LOGOUT_ALL_DEVICES',
  'REGISTRATION',
  'TWO_FACTOR_UPDATED',
]

export function getSupportedActivityTypes() {
  return SUPPORTED_ACTION_TYPES
}

export async function listUserActivities(userId, { page = 1, limit = 10, actionType } = {}) {
  const query = { userId }
  if (actionType) {
    query.actionType = actionType
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50)
  const safePage = Math.max(Number(page) || 1, 1)
  const skip = (safePage - 1) * safeLimit

  const [total, items] = await Promise.all([
    ActivityLog.countDocuments(query),
    ActivityLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
  ])

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
  }
}
