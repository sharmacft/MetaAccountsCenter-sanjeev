import dotenv from 'dotenv'
import { createApp } from './app.js'
import { connectDB } from './config/db.js'
import { seedDemoData } from './utils/seed.js'

dotenv.config()

const port = process.env.PORT || 4000

async function start() {
  await connectDB()
  await seedDemoData()

  const app = createApp()
  app.listen(port, () => {
    console.log(`Meta Accounts Center API running on http://localhost:${port}`)
  })
}

start().catch((error) => {
  console.error('Failed to start server:', error)
  process.exit(1)
})

