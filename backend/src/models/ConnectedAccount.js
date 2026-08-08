import mongoose from 'mongoose'

const connectedAccountSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: String, required: true, enum: ['facebook', 'instagram', 'whatsapp'] },
    accountName: { type: String, required: true, trim: true },
    status: { type: String, default: 'connected' },
    connectedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

connectedAccountSchema.index({ userId: 1, provider: 1 }, { unique: true })

export const ConnectedAccount = mongoose.model('ConnectedAccount', connectedAccountSchema)
