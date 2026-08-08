import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { SecuritySetting } from '../models/SecuritySetting.js'
import { PrivacySetting } from '../models/PrivacySetting.js'
import { ConnectedAccount } from '../models/ConnectedAccount.js'
import { UserSession } from '../models/UserSession.js'
import { ActivityLog } from '../models/ActivityLog.js'

export async function seedDemoData() {
  const existing = await User.findOne({ email: 'sanjeev@example.com' })
  if (existing) return existing

  const passwordHash = await bcrypt.hash('Password@123', 10)
  const user = await User.create({
    name: 'Sanjeev Kumar',
    email: 'sanjeev@example.com',
    phone: '+91 98765 43210',
    dob: '1996-04-21',
    profilePicture: null,
    passwordHash,
  })

  await SecuritySetting.create({
    userId: user._id,
    twoFactorEnabled: true,
    passwordUpdatedAt: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000),
  })

  await PrivacySetting.create({
    userId: user._id,
    profileVisibility: 'friends',
    emailVisibility: 'private',
    phoneVisibility: 'private',
    personalizedAds: false,
    dataSharing: false,
  })

  await ConnectedAccount.insertMany([
    {
      userId: user._id,
      provider: 'facebook',
      accountName: 'Sanjeev Kumar',
      connectedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    },
    {
      userId: user._id,
      provider: 'instagram',
      accountName: '@sanjeev.designs',
      connectedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
  ])

  await UserSession.insertMany([
    {
      userId: user._id,
      sessionId: 'seed-session-windows',
      deviceName: 'Windows Laptop',
      browser: 'Chrome 126',
      operatingSystem: 'Windows 11',
      ipAddress: '192.168.1.22',
      isActive: true,
      loginAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      lastActiveAt: new Date(),
    },
    {
      userId: user._id,
      sessionId: 'seed-session-iphone',
      deviceName: 'iPhone 15',
      browser: 'Safari 17',
      operatingSystem: 'iOS 17',
      ipAddress: '192.168.1.45',
      isActive: true,
      loginAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      lastActiveAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
  ])

  await ActivityLog.insertMany([
    {
      userId: user._id,
      actionType: 'LOGIN',
      description: 'Signed in successfully',
      deviceName: 'Windows Laptop',
      browser: 'Chrome 126',
      ipAddress: '192.168.1.22',
    },
    {
      userId: user._id,
      actionType: 'PROFILE_UPDATED',
      description: 'Updated profile information',
      deviceName: 'Windows Laptop',
      browser: 'Chrome 126',
      ipAddress: '192.168.1.22',
    },
    {
      userId: user._id,
      actionType: 'ACCOUNT_CONNECTED',
      description: 'Connected Instagram account',
      deviceName: 'Windows Laptop',
      browser: 'Chrome 126',
      ipAddress: '192.168.1.22',
    },
    {
      userId: user._id,
      actionType: 'PRIVACY_UPDATED',
      description: 'Changed privacy preferences',
      deviceName: 'iPhone 15',
      browser: 'Safari 17',
      ipAddress: '192.168.1.45',
    },
  ])

  return user
}
