import { Router } from 'express'
import { authRequired } from '../middleware/auth.js'
import { getProfile, updateProfile, updateProfilePicture } from '../controllers/profileController.js'

const router = Router()

router.get('/', authRequired, getProfile)
router.patch('/', authRequired, updateProfile)
router.put('/', authRequired, updateProfile)
router.post('/picture', authRequired, updateProfilePicture)

export default router
