import { fail, ok } from '../utils/response.js'
import { PrivacySetting } from '../models/PrivacySetting.js'
import { privacyUpdateSchema } from '../validators/privacyValidators.js'
import { logActivity } from '../services/activityService.js'
import { getClientMeta } from '../services/authService.js'

export async function getPrivacy(req, res) {
  const privacy = await PrivacySetting.findOne({ userId: req.user.id })
  return ok(res, privacy, 'Privacy loaded.')
}

export async function updatePrivacy(req, res) {
  const parsed = privacyUpdateSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid privacy settings.', parsed.error.flatten())
  }

  const privacy = await PrivacySetting.findOneAndUpdate({ userId: req.user.id }, parsed.data, { new: true, upsert: true })

  await logActivity(req.user.id, 'PRIVACY_UPDATED', 'Updated privacy settings', getClientMeta(req))

  return ok(res, privacy, 'Privacy settings updated.')
}
