import mongoose from 'mongoose'

const userSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionId: { type: String, required: true, unique: true, index: true },
    deviceName: { type: String, required: true },
    browser: { type: String, required: true },
    operatingSystem: { type: String, required: true },
    ipAddress: { type: String, required: true },
    loginAt: { type: Date, default: Date.now },
    lastActiveAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

userSessionSchema.index({ userId: 1, isActive: 1 })

userSessionSchema.virtual('os').get(function getOperatingSystem() {
  return this.operatingSystem
})

userSessionSchema.virtual('active').get(function getActiveStatus() {
  return this.isActive
})

export const UserSession = mongoose.model('UserSession', userSessionSchema)
