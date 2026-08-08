import { Router } from 'express'
import { authRequired } from '../middleware/auth.js'
import { getDashboard } from '../controllers/dashboardController.js'

const router = Router()

router.get('/', authRequired, getDashboard)

export default router

