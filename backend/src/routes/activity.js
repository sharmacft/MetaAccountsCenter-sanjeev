import { Router } from 'express'
import { authRequired } from '../middleware/auth.js'
import { listActivity } from '../controllers/activityController.js'

const router = Router()

router.get('/', authRequired, listActivity)

export default router
