import { fail, ok } from '../utils/response.js'
import {
  listUserDevices,
  revokeUserDevice,
  logoutUserFromAllDevices,
} from '../services/deviceService.js'

const DEFAULT_LIMIT = 10

export async function listDevices(req, res) {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || DEFAULT_LIMIT)

  const result = await listUserDevices(req.user.id, req.session?.sessionId, { page, limit })
  return ok(res, result, 'Devices loaded.')
}

export async function removeDevice(req, res) {
  try {
    await revokeUserDevice(req.user.id, req.params.id, req)
    return ok(res, { removed: true }, 'Device session removed.')
  } catch (error) {
    return fail(res, error.statusCode || 500, error.message || 'Could not remove device session.')
  }
}

export async function logoutAllDevices(req, res) {
  const result = await logoutUserFromAllDevices(req.user.id, req)
  return ok(res, result, 'Logged out from all devices.')
}
