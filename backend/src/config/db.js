import mongoose from 'mongoose'

export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/MetaAccountsCenter-Sanjeev'

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  await mongoose.connect(uri, {
    dbName: process.env.MONGO_DB_NAME || 'MetaAccountsCenter-Sanjeev',
  })

  return mongoose.connection
}

