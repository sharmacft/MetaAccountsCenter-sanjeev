import { fail, created, ok } from '../utils/response.js'
import {
  connectUserAccount,
  listUserConnectedAccounts,
  removeUserConnectedAccount,
} from '../services/accountService.js'
import { connectedAccountCreateSchema } from '../validators/accountValidators.js'

export async function listConnectedAccounts(req, res) {
  const accounts = await listUserConnectedAccounts(req.user.id)
  return ok(res, accounts, 'Connected accounts loaded.')
}

export async function createConnectedAccount(req, res) {
  const parsed = connectedAccountCreateSchema.safeParse(req.body)
  if (!parsed.success) {
    return fail(res, 400, 'Invalid connected account data.', parsed.error.flatten())
  }

  try {
    const account = await connectUserAccount(req.user.id, parsed.data, req)
    return created(res, account, 'Account connected.')
  } catch (error) {
    return fail(res, error.statusCode || 500, error.message || 'Could not connect account.')
  }
}

export async function removeConnectedAccount(req, res) {
  try {
    await removeUserConnectedAccount(req.user.id, req.params.id, req)
    return ok(res, { removed: true }, 'Account removed.')
  } catch (error) {
    return fail(res, error.statusCode || 500, error.message || 'Could not remove account.')
  }
}
