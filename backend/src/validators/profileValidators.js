import { z } from 'zod'

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').optional(),
  email: z.string().trim().email('Enter a valid email address.').optional(),
  phone: z
    .string()
    .trim()
    .min(7, 'Phone number is too short.')
    .max(20, 'Phone number is too long.')
    .optional()
    .or(z.literal('')),
  dob: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must use YYYY-MM-DD format.')
    .optional()
    .or(z.literal('')),
  profilePicture: z.string().trim().url('Profile picture must be a valid URL.').nullable().optional(),
})

export const profilePictureSchema = z.object({
  profilePicture: z.string().trim().url('Profile picture must be a valid URL.'),
})
