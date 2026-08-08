# MongoDB Collections

The backend uses local MongoDB with Mongoose. The collections below map to the current models in `backend/src/models`.

## `users`

- `_id` ObjectId
- `name`
- `email` unique
- `phone`
- `dob`
- `profilePicture`
- `passwordHash`
- `passwordResetTokenHash`
- `passwordResetExpiresAt`
- `createdAt`
- `updatedAt`

## `connectedaccounts`

- `_id` ObjectId
- `userId` ObjectId ref `users`
- `provider`
- `accountName`
- `status`
- `connectedAt`
- `createdAt`
- `updatedAt`

## `usersessions`

- `_id` ObjectId
- `userId` ObjectId ref `users`
- `sessionId` unique
- `deviceName`
- `browser`
- `operatingSystem`
- `ipAddress`
- `isActive`
- `loginAt`
- `lastActiveAt`
- `createdAt`
- `updatedAt`

## `activitylogs`

- `_id` ObjectId
- `userId` ObjectId ref `users`
- `actionType`
- `description`
- `deviceName`
- `browser`
- `ipAddress`
- `createdAt`

## `privacysettings`

- `_id` ObjectId
- `userId` ObjectId ref `users`
- `profileVisibility`
- `emailVisibility`
- `phoneVisibility`
- `personalizedAds`
- `dataSharing`
- `createdAt`
- `updatedAt`

Enum values:

- `public`
- `friends`
- `private`

## `securitysettings`

- `_id` ObjectId
- `userId` ObjectId ref `users`
- `twoFactorEnabled`
- `passwordChangedAt`
- `createdAt`
- `updatedAt`

## Relationship Summary

- One user has many connected accounts.
- One user has many sessions.
- One user has many activity logs.
- One user has exactly one privacy settings document.
- One user has exactly one security settings document.

## Seed Data

When the backend starts, it seeds a demo user:

- Email: `sanjeev@example.com`
- Password: `Password@123`
