import mongoose from 'mongoose'

const securitySettingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    twoFactorEnabled: { type: Boolean, default: false },
    passwordChangedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

export const SecuritySetting = mongoose.model('SecuritySetting', securitySettingSchema)
