import mongoose from 'mongoose'

const privacySettingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    profileVisibility: { type: String, enum: ['public', 'friends', 'private'], default: 'friends' },
    emailVisibility: { type: String, enum: ['public', 'friends', 'private'], default: 'private' },
    phoneVisibility: { type: String, enum: ['public', 'friends', 'private'], default: 'private' },
    personalizedAds: { type: Boolean, default: false },
    dataSharing: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const PrivacySetting = mongoose.model('PrivacySetting', privacySettingSchema)
