import { z } from 'zod'

export const connectedAccountCreateSchema = z.object({
  provider: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
    z.enum(['facebook', 'instagram', 'whatsapp']),
  ),
  accountName: z.string().trim().min(2, 'Account name must be at least 2 characters.'),
})
