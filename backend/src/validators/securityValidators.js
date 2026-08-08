import { z } from 'zod'

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(8, 'Current password must be at least 8 characters.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
})

export const twoFactorSchema = z.object({
  twoFactorEnabled: z.boolean(),
})
