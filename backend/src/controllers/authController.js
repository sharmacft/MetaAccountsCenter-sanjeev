import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { SecuritySetting } from '../models/SecuritySetting.js'
import { PrivacySetting } from '../models/PrivacySetting.js'
import { UserSession } from '../models/UserSession.js'
import { ActivityLog } from '../models/ActivityLog.js'
import {
  createDefaultAccountSettings,
  createPasswordResetToken,
  createSessionAndToken,
  serializeSession,
  serializeUser,
} from '../services/authService.js'
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/authValidators.js'
import { created, fail, ok } from '../utils/response.js'
import { logActivity } from '../services/activityService.js'

function normalizeOptionalString(value) {
  if (value === undefined || value === null || value === '') {
    return ''
  }

  return value
}

async function buildAuthPayload(user, req, { actionType, description }) {
  const { token, session } = await createSessionAndToken(user, req, { actionType, description })

  return {
    token,
    session,
    user: serializeUser(user),
  }
}

export async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid registration data.', parsed.error.flatten())
  }

  const name = parsed.data.name.trim()
  const email = parsed.data.email.trim().toLowerCase()
  const existing = await User.findOne({ email })

  if (existing) {
    return fail(res, 409, 'Email already exists.')
  }

  const user = await User.create({
    name,
    email,
    phone: normalizeOptionalString(parsed.data.phone),
    dob: normalizeOptionalString(parsed.data.dob),
    passwordHash: await bcrypt.hash(parsed.data.password, 10),
  })

  await createDefaultAccountSettings(user._id)

  await logActivity(user._id, 'REGISTRATION', 'Created a new account', {
    deviceName: 'Web Browser',
    browser: 'Browser',
    ipAddress: '127.0.0.1',
  })

  const payload = await buildAuthPayload(user, req, {
    actionType: null,
    description: null,
  })

  return created(res, payload, 'Registration successful.')
}

export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid login data.', parsed.error.flatten())
  }

  const email = parsed.data.email.trim().toLowerCase()
  const user = await User.findOne({ email }).select('+passwordHash')

  if (!user) {
    return fail(res, 401, 'Invalid email or password.')
  }

  const passwordOk = await bcrypt.compare(parsed.data.password, user.passwordHash)
  if (!passwordOk) {
    return fail(res, 401, 'Invalid email or password.')
  }

  const payload = await buildAuthPayload(user, req, {
    actionType: 'LOGIN',
    description: 'Signed in successfully',
  })

  return ok(res, payload, 'Login successful.')
}

export async function logout(req, res) {
  if (!req.session) {
    return fail(res, 401, 'Session not found.')
  }

  req.session.isActive = false
  req.session.lastActiveAt = new Date()
  await req.session.save()

  await logActivity(req.user.id, 'LOGOUT', 'Signed out successfully', {
    deviceName: req.session.deviceName,
    browser: req.session.browser,
    ipAddress: req.session.ipAddress,
  })

  return ok(res, { loggedOut: true }, 'Logged out.')
}

export async function forgotPassword(req, res) {
  const parsed = forgotPasswordSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid forgot password request.', parsed.error.flatten())
  }

  const email = parsed.data.email.trim().toLowerCase()
  const user = await User.findOne({ email })

  if (user) {
    const { rawToken, tokenHash, expiresAt } = createPasswordResetToken()
    user.passwordResetTokenHash = tokenHash
    user.passwordResetExpiresAt = expiresAt
    await user.save()

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[Auth] Reset token for ${email}: ${rawToken}`)
    }

    return ok(
      res,
      process.env.NODE_ENV !== 'production'
        ? {
            sent: true,
            mockResetToken: rawToken,
            expiresAt,
          }
        : { sent: true },
      'Password reset instructions prepared.',
    )
  }

  return ok(res, { sent: true }, 'Password reset instructions prepared.')
}

export async function resetPassword(req, res) {
  const parsed = resetPasswordSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid reset password request.', parsed.error.flatten())
  }

  const tokenHash = crypto.createHash('sha256').update(parsed.data.token.trim()).digest('hex')
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +passwordResetTokenHash +passwordResetExpiresAt')

  if (!user) {
    return fail(res, 400, 'Reset token is invalid or has expired.')
  }

  user.passwordHash = await bcrypt.hash(parsed.data.password, 10)
  user.passwordResetTokenHash = null
  user.passwordResetExpiresAt = null
  await user.save()

  await SecuritySetting.findOneAndUpdate(
    { userId: user._id },
    { passwordChangedAt: new Date() },
    { new: true },
  )

  await ActivityLog.create({
    userId: user._id,
    actionType: 'PASSWORD_CHANGED',
    description: 'Password reset successfully',
    deviceName: 'Web Browser',
    browser: 'Browser',
    ipAddress: '127.0.0.1',
  })

  return ok(res, { reset: true }, 'Password reset successful.')
}

export async function me(req, res) {
  const [user, security, privacy, activeSessionCount] = await Promise.all([
    User.findById(req.user.id),
    SecuritySetting.findOne({ userId: req.user.id }),
    PrivacySetting.findOne({ userId: req.user.id }),
    UserSession.countDocuments({ userId: req.user.id, isActive: true }),
  ])

  return ok(
    res,
    {
      user: serializeUser(user),
      session: req.session ? serializeSession(req.session) : null,
      security,
      privacy,
      activeSessionCount,
    },
    'Current user loaded.',
  )
}
