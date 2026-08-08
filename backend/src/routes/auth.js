import { Router } from 'express'
import { authRequired } from '../middleware/auth.js'
import { authWriteLimiter } from '../middleware/rateLimit.js'
import {
  register,
  login,
  forgotPassword,
  logout,
  me,
  resetPassword,
} from '../controllers/authController.js'

const router = Router()

router.post('/register', authWriteLimiter, register)
router.post('/login', authWriteLimiter, login)
router.post('/forgot-password', authWriteLimiter, forgotPassword)
router.post('/reset-password', authWriteLimiter, resetPassword)
router.post('/logout', authRequired, logout)
router.get('/me', authRequired, me)

export default router
