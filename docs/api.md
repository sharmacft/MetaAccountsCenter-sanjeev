# API Documentation

Base URL: `http://localhost:4000/api`

## Response Format

Success:

```json
{
  "success": true,
  "message": "Success message",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Error message",
  "errors": []
}
```

## Authentication Model

- JWT tokens contain `userId` and `sessionId`.
- Every authenticated request must send `Authorization: Bearer <token>`.
- The backend checks that the token is valid and that the linked `UserSession` is still active.
- Logging out deactivates the current session so the token stops working immediately.

## Health

### `GET /health`

Returns service status.

## Authentication

### `POST /auth/register`

Registers a user, creates default privacy/security settings, starts a session, and returns a JWT.

Body:

```json
{
  "name": "Sanjeev Kumar",
  "email": "sanjeev@example.com",
  "password": "Password@123",
  "phone": "+91 98765 43210",
  "dob": "1996-04-21"
}
```

### `POST /auth/login`

Validates credentials, creates a session, logs a `LOGIN` activity, and returns a JWT.

Body:

```json
{
  "email": "sanjeev@example.com",
  "password": "Password@123"
}
```

### `POST /auth/logout`

Deactivates the current session and logs a `LOGOUT` activity.

Auth required: yes

### `POST /auth/forgot-password`

Creates a mock reset token for the account if the email exists.

Body:

```json
{
  "email": "sanjeev@example.com"
}
```

Development response may include `mockResetToken` for local testing.

### `POST /auth/reset-password`

Resets the password using the reset token.

Body:

```json
{
  "token": "reset-token-here",
  "password": "NewPassword@123"
}
```

### `GET /auth/me`

Returns the authenticated user profile without password data, along with the current session, privacy settings, and security settings.

Auth required: yes

## Dashboard

### `GET /dashboard`

Returns:

- Profile summary
- Connected accounts
- Security status
- Recent activities
- Connected devices

Auth required: yes

## Profile

### `GET /profile`

Returns profile data.

### `PATCH /profile`

Updates profile fields.

Body fields:

- `name`
- `email`
- `phone`
- `dob`
- `profilePicture`

## Connected Accounts

### `GET /connected-accounts`

Lists connected accounts.

### `POST /connected-accounts`

Connects a mock account.

Body:

```json
{
  "provider": "facebook",
  "accountName": "Sanjeev Kumar"
}
```

### `DELETE /connected-accounts/:id`

Removes a connected account.

## Security

### `GET /security`

Returns security settings and active sessions.

### `GET /security/sessions`

Returns the authenticated user's active sessions.

### `PUT /security/password`

Changes the password after validating the current password.

### `PUT /security/2fa`

Toggles mock two-factor authentication on or off.

### `POST /security/logout-all`

Deactivates all active sessions.

### `DELETE /security/sessions/:id`

Deactivates a single session.

## Privacy

### `GET /privacy`

Returns privacy settings.

### `PUT /privacy`

Updates privacy preferences.

Body fields:

- `profileVisibility` - `public`, `friends`, `private`
- `emailVisibility` - `public`, `friends`, `private`
- `phoneVisibility` - `public`, `friends`, `private`
- `personalizedAds`
- `dataSharing`

## Activity

### `GET /activities`

Returns the activity history ordered by newest first.

Query params:

- `page`
- `limit`
- `actionType` - optional filter, one of `LOGIN`, `LOGOUT`, `PASSWORD_CHANGED`, `PROFILE_UPDATED`, `ACCOUNT_CONNECTED`, `ACCOUNT_REMOVED`, `PRIVACY_UPDATED`, `SESSION_REVOKED`, `LOGOUT_ALL_DEVICES`

## Devices

### `GET /devices`

Lists active and inactive device sessions for the user.

### `DELETE /devices/:id`

Deactivates a device session.

### `POST /devices/logout-all`

Deactivates all active device sessions for the current user.
