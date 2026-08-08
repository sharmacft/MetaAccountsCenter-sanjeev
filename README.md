# Meta Accounts Center

Full-stack assignment for securely managing profile data, connected accounts, privacy, security, activities, and devices.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Auth: JWT
- Validation: Zod and React Hook Form
- Styling: Bootstrap with a small amount of project-specific CSS

## What’s Implemented

- Secure registration, login, logout, forgot password, and reset password
- Protected dashboard with profile, connected accounts, security status, recent activities, and devices
- Profile editing with validation and API feedback
- Connected account management for Facebook, Instagram, and WhatsApp mock providers
- Security center with password change, 2FA toggle, active sessions, and logout controls
- Privacy controls with visibility and sharing settings
- Activity and device screens backed by real APIs
- Responsive layout for desktop, tablet, and mobile

## Demo Credentials

- Email: `sanjeev@example.com`
- Password: `Password@123`

## Run

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Copy [`.env.example`](/E:/InterviewMachineTestFolder/MetaAccountsCenter-Sanjeev/.env.example) to your local `.env` file and adjust values as needed.

## Docs

- [API documentation](docs/api.md)
- [Database schema](docs/database-schema.md)
- [ER diagram outline](docs/er-diagram.md)
- [Assignment checklist](docs/assignment-checklist.md)

## Notes

- Forgot password, 2FA, and connected social providers are mock flows, which is acceptable in the assignment brief.
- The backend is using JWT with session validation and protected routes.
- The frontend uses real backend APIs for all core flows, not fake client-only data.
