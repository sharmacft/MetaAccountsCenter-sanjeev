import { fail, ok } from '../utils/response.js'
import {
  getUserProfile,
  updateUserProfile,
  updateProfilePicture as updateProfilePictureService,
} from '../services/profileService.js'
import { profileUpdateSchema, profilePictureSchema } from '../validators/profileValidators.js'

export async function getProfile(req, res) {
  const profile = await getUserProfile(req.user.id)
  return ok(res, profile, 'Profile loaded.')
}

export async function updateProfile(req, res) {
  const parsed = profileUpdateSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid profile data.', parsed.error.flatten())
  }

  try {
    const profile = await updateUserProfile(req.user.id, parsed.data, req)
    return ok(res, profile, 'Profile updated.')
  } catch (error) {
    return fail(res, error.statusCode || 500, error.message || 'Could not update profile.')
  }
}

export async function updateProfilePicture(req, res) {
  const parsed = profilePictureSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid profile picture.', parsed.error.flatten())
  }

  try {
    const profile = await updateProfilePictureService(req.user.id, parsed.data.profilePicture, req)
    return ok(res, profile, 'Profile picture updated.')
  } catch (error) {
    return fail(res, error.statusCode || 500, error.message || 'Could not update profile picture.')
  }
}
