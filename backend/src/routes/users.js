import { Router } from 'express'
import { authRequired } from '../middleware/auth.js'
import { getProfile, updateProfile, updateProfilePicture } from '../controllers/profileController.js'

const router = Router()

router.get('/profile', authRequired, getProfile)
router.put('/profile', authRequired, updateProfile)
router.post('/profile-picture', authRequired, updateProfilePicture)

export default router
