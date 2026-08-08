import { Router } from 'express'
import { authRequired } from '../middleware/auth.js'
import { getPrivacy, updatePrivacy } from '../controllers/privacyController.js'

const router = Router()

router.get('/', authRequired, getPrivacy)
router.put('/', authRequired, updatePrivacy)
router.patch('/', authRequired, updatePrivacy)

export default router
