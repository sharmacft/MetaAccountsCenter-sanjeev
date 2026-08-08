import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'
import { UserSession } from '../models/UserSession.js'

export async function authRequired(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token required.',
      errors: [],
    })
  }

  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET || 'meta_accounts_center_dev_secret')

    if (!payload?.userId || !payload?.sessionId) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
        errors: [],
      })
    }

    const [user, session] = await Promise.all([
      User.findById(payload.userId),
      UserSession.findOne({
        userId: payload.userId,
        sessionId: payload.sessionId,
        isActive: true,
      }),
    ])

    if (!user || !session) {
      return res.status(401).json({
        success: false,
        message: 'Session has been revoked or expired.',
        errors: [],
      })
    }

    session.lastActiveAt = new Date()
    await session.save()

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    }
    req.session = session

    return next()
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
      errors: [],
    })
  }
}
