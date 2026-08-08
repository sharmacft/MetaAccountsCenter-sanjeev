import { createSlice } from '@reduxjs/toolkit'
import { clearAuthState, sessionExpired } from './authSlice'

const userSlice = createSlice({
  name: 'user',
  initialState: {
    currentUser: null,
    session: null,
    security: null,
    privacy: null,
    activeSessionCount: 0,
  },
  reducers: {
    setCurrentUser(state, action) {
      state.currentUser = action.payload || null
    },
    setUserContext(state, action) {
      const payload = action.payload || {}
      state.currentUser = payload.user || null
      state.session = payload.session || null
      state.security = payload.security || null
      state.privacy = payload.privacy || null
      state.activeSessionCount = payload.activeSessionCount || 0
    },
    clearUserState(state) {
      state.currentUser = null
      state.session = null
      state.security = null
      state.privacy = null
      state.activeSessionCount = 0
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(clearAuthState, (state) => {
        state.currentUser = null
        state.session = null
        state.security = null
        state.privacy = null
        state.activeSessionCount = 0
      })
      .addCase(sessionExpired, (state) => {
        state.currentUser = null
        state.session = null
        state.security = null
        state.privacy = null
        state.activeSessionCount = 0
      })
  },
})

export const { setCurrentUser, setUserContext, clearUserState } = userSlice.actions
export default userSlice.reducer
