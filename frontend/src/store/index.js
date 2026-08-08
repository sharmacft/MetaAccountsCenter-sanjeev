import { configureStore } from '@reduxjs/toolkit'
import authReducer, { sessionExpired } from './authSlice'
import userReducer from './userSlice'
import { setUnauthorizedHandler } from '../services/api'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
  },
})

setUnauthorizedHandler(() => {
  store.dispatch(sessionExpired())
})

