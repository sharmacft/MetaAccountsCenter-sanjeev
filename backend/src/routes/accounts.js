import { Router } from 'express'
import { authRequired } from '../middleware/auth.js'
import {
  listConnectedAccounts,
  createConnectedAccount,
  removeConnectedAccount,
} from '../controllers/accountController.js'

const router = Router()

router.get('/', authRequired, listConnectedAccounts)
router.post('/', authRequired, createConnectedAccount)
router.post('/connect', authRequired, createConnectedAccount)
router.delete('/:id', authRequired, removeConnectedAccount)

export default router
