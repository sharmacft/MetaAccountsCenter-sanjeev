import { Router } from 'express'
import { authRequired } from '../middleware/auth.js'
import {
  getSecurity,
  listSecuritySessions,
  updateSecurity,
  changePassword,
  logoutAllDevices,
  removeSession,
} from '../controllers/securityController.js'

const router = Router()

router.get('/', authRequired, getSecurity)
router.get('/sessions', authRequired, listSecuritySessions)
router.patch('/', authRequired, updateSecurity)
router.put('/2fa', authRequired, updateSecurity)
router.put('/password', authRequired, changePassword)
router.post('/change-password', authRequired, changePassword)
router.post('/logout-all', authRequired, logoutAllDevices)
router.delete('/sessions/:id', authRequired, removeSession)

export default router
