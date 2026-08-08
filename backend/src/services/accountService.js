import { ConnectedAccount } from '../models/ConnectedAccount.js'
import { logActivity } from './activityService.js'
import { getClientMeta } from './authService.js'

function normalizeProvider(provider) {
  return String(provider || '').trim().toLowerCase()
}

export async function listUserConnectedAccounts(userId) {
  return ConnectedAccount.find({ userId }).sort({ connectedAt: -1 })
}

export async function connectUserAccount(userId, payload, req) {
  const provider = normalizeProvider(payload.provider)
  const accountName = String(payload.accountName || '').trim()

  const existing = await ConnectedAccount.findOne({ userId, provider })
  if (existing) {
    const error = new Error('Provider is already connected for this user.')
    error.statusCode = 409
    throw error
  }

  const account = await ConnectedAccount.create({
    userId,
    provider,
    accountName,
    status: 'connected',
    connectedAt: new Date(),
  })

  await logActivity(userId, 'ACCOUNT_CONNECTED', `Connected ${provider} account`, getClientMeta(req))
  return account
}

export async function removeUserConnectedAccount(userId, accountId, req) {
  const account = await ConnectedAccount.findOneAndDelete({ _id: accountId, userId })
  if (!account) {
    const error = new Error('Connected account not found.')
    error.statusCode = 404
    throw error
  }

  await logActivity(userId, 'ACCOUNT_REMOVED', `Removed ${account.provider} account`, getClientMeta(req))
  return account
}
