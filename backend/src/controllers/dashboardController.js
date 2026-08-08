import { User } from '../models/User.js'
import { ConnectedAccount } from '../models/ConnectedAccount.js'
import { SecuritySetting } from '../models/SecuritySetting.js'
import { PrivacySetting } from '../models/PrivacySetting.js'
import { ActivityLog } from '../models/ActivityLog.js'
import { UserSession } from '../models/UserSession.js'

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    dob: user.dob,
    profilePicture: user.profilePicture,
    createdAt: user.createdAt,
  }
}

export async function getDashboard(req, res) {
  const user = await User.findById(req.user.id)
  const security = await SecuritySetting.findOne({ userId: user._id })
  const privacy = await PrivacySetting.findOne({ userId: user._id })
  const connectedAccounts = await ConnectedAccount.find({ userId: user._id }).sort({ connectedAt: -1 })
  const recentActivities = await ActivityLog.find({ userId: user._id }).sort({ createdAt: -1 }).limit(6)
  const connectedDevices = await UserSession.find({ userId: user._id }).sort({ lastActiveAt: -1 })

  return res.json({
    message: 'Dashboard loaded.',
    data: {
      profile: serializeUser(user),
      connectedAccounts,
      securityStatus: {
        twoFactorEnabled: security?.twoFactorEnabled ?? false,
        activeSessions: connectedDevices.filter((session) => session.isActive).length,
      },
      privacy,
      recentActivities,
      connectedDevices,
    },
  })
}
