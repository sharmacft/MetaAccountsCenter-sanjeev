import { Router } from 'express'
import { authRequired } from '../middleware/auth.js'
import { listDevices, removeDevice, logoutAllDevices } from '../controllers/deviceController.js'

const router = Router()

router.get('/', authRequired, listDevices)
router.delete('/:id', authRequired, removeDevice)
router.post('/logout-all', authRequired, logoutAllDevices)

export default router
