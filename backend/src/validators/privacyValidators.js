import { z } from 'zod'

const visibilityEnum = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
  z.enum(['public', 'friends', 'private']),
)

export const privacyUpdateSchema = z.object({
  profileVisibility: visibilityEnum.optional(),
  emailVisibility: visibilityEnum.optional(),
  phoneVisibility: visibilityEnum.optional(),
  personalizedAds: z.boolean().optional(),
  dataSharing: z.boolean().optional(),
})
