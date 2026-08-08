import { fail, ok } from '../utils/response.js'
import { getSupportedActivityTypes, listUserActivities } from '../services/activityService.js'

const DEFAULT_LIMIT = 10

export async function listActivity(req, res) {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || DEFAULT_LIMIT)
  const actionType = req.query.actionType ? String(req.query.actionType).trim().toUpperCase() : ''

  if (actionType && !getSupportedActivityTypes().includes(actionType)) {
    return fail(res, 400, 'Invalid activity type filter.')
  }

  const result = await listUserActivities(req.user.id, {
    page,
    limit,
    actionType: actionType || undefined,
  })

  return ok(res, result, 'Activity history loaded.')
}
