import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    dob: { type: String, default: '', trim: true },
    profilePicture: { type: String, default: null },
    passwordHash: { type: String, required: true, select: false },
    passwordResetTokenHash: { type: String, default: null, select: false, index: true },
    passwordResetExpiresAt: { type: Date, default: null },
  },
  { timestamps: true },
)

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash)
}

export const User = mongoose.model('User', userSchema)
