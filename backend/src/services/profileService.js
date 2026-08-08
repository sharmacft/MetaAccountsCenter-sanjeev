import { User } from '../models/User.js'
import { logActivity } from './activityService.js'
import { serializeUser, getClientMeta } from './authService.js'

function normalizeOptionalString(value) {
  if (value === undefined || value === null || value === '') {
    return ''
  }

  return value
}

export async function getUserProfile(userId) {
  const user = await User.findById(userId)
  if (!user) {
    const error = new Error('User not found.')
    error.statusCode = 404
    throw error
  }
  return serializeUser(user)
}

export async function updateUserProfile(userId, payload, req) {
  const updates = {}

  if (payload.name !== undefined) updates.name = payload.name.trim()
  if (payload.email !== undefined) updates.email = payload.email.trim().toLowerCase()
  if (payload.phone !== undefined) updates.phone = normalizeOptionalString(payload.phone)
  if (payload.dob !== undefined) updates.dob = normalizeOptionalString(payload.dob)
  if (payload.profilePicture !== undefined) updates.profilePicture = payload.profilePicture

  if (updates.email) {
    const duplicate = await User.findOne({ email: updates.email, _id: { $ne: userId } })
    if (duplicate) {
      const error = new Error('Email already exists.')
      error.statusCode = 409
      throw error
    }
  }

  const user = await User.findByIdAndUpdate(userId, updates, { new: true })
  if (!user) {
    const error = new Error('User not found.')
    error.statusCode = 404
    throw error
  }
  await logActivity(userId, 'PROFILE_UPDATED', 'Updated profile information', getClientMeta(req))
  return serializeUser(user)
}

export async function updateProfilePicture(userId, profilePicture, req) {
  const user = await User.findByIdAndUpdate(
    userId,
    { profilePicture },
    { new: true },
  )
  if (!user) {
    const error = new Error('User not found.')
    error.statusCode = 404
    throw error
  }

  await logActivity(userId, 'PROFILE_UPDATED', 'Updated profile picture', getClientMeta(req))
  return serializeUser(user)
}
