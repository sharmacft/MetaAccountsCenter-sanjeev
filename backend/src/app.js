import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import authRoutes from './routes/auth.js'
import dashboardRoutes from './routes/dashboard.js'
import usersRoutes from './routes/users.js'
import profileRoutes from './routes/profile.js'
import accountRoutes from './routes/accounts.js'
import securityRoutes from './routes/security.js'
import privacyRoutes from './routes/privacy.js'
import activityRoutes from './routes/activity.js'
import deviceRoutes from './routes/devices.js'
import { errorHandler, notFound } from './middleware/error.js'

export function createApp() {
  const app = express()

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || true,
      credentials: true,
    }),
  )
  app.use(helmet())
  app.use(express.json({ limit: '2mb' }))

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Meta Accounts Center API' })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/dashboard', dashboardRoutes)
  app.use('/api/users', usersRoutes)
  app.use('/api/profile', profileRoutes)
  app.use('/api/accounts', accountRoutes)
  app.use('/api/connected-accounts', accountRoutes)
  app.use('/api/security', securityRoutes)
  app.use('/api/privacy', privacyRoutes)
  app.use('/api/activity', activityRoutes)
  app.use('/api/activities', activityRoutes)
  app.use('/api/devices', deviceRoutes)

  app.use(notFound)
  app.use(errorHandler)

  return app
}
