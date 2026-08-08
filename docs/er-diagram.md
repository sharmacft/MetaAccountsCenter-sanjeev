# ER Diagram Outline

```text
Users
  _id
  name
  email
  phone
  dob
  profilePicture
  passwordHash
  passwordResetTokenHash
  passwordResetExpiresAt

ConnectedAccounts
  _id
  userId -> Users._id
  provider
  accountName
  status
  connectedAt

UserSessions
  _id
  userId -> Users._id
  sessionId
  deviceName
  browser
  operatingSystem
  ipAddress
  isActive
  loginAt
  lastActiveAt

ActivityLogs
  _id
  userId -> Users._id
  actionType
  description
  deviceName
  browser
  ipAddress
  createdAt

PrivacySettings
  _id
  userId -> Users._id
  profileVisibility
  emailVisibility
  phoneVisibility
  personalizedAds
  dataSharing

SecuritySettings
  _id
  userId -> Users._id
  twoFactorEnabled
  passwordChangedAt
```

## Relationship Summary

- One user has many connected accounts.
- One user has many sessions.
- One user has many activity logs.
- One user has one privacy settings document.
- One user has one security settings document.
