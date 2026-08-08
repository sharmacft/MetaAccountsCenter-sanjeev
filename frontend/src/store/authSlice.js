import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { authService } from '../services/authService'
import { clearStoredToken, readStoredToken, writeStoredToken } from '../services/authStorage'

function getErrorMessage(error) {
  return error?.message || 'Request failed.'
}

export const fetchCurrentUser = createAsyncThunk('auth/fetchCurrentUser', async (_, { rejectWithValue }) => {
  try {
    return await authService.me()
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const data = await authService.login(credentials)
    writeStoredToken(data?.token || '')
    return data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const register = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const data = await authService.register(payload)
    writeStoredToken(data?.token || '')
    return data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const forgotPassword = createAsyncThunk('auth/forgotPassword', async (payload, { rejectWithValue }) => {
  try {
    return await authService.forgotPassword(payload)
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const resetPassword = createAsyncThunk('auth/resetPassword', async (payload, { rejectWithValue }) => {
  try {
    return await authService.resetPassword(payload)
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const logout = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await authService.logout()
    clearStoredToken()
    return { loggedOut: true }
  } catch (error) {
    clearStoredToken()
    return rejectWithValue(getErrorMessage(error))
  }
})

const initialToken = readStoredToken()

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: initialToken,
    status: initialToken ? 'checking' : 'idle',
    error: null,
    message: '',
    resetPayload: null,
  },
  reducers: {
    clearAuthState(state) {
      state.token = ''
      state.status = 'idle'
      state.error = null
      state.message = ''
      state.resetPayload = null
      clearStoredToken()
    },
    sessionExpired(state) {
      state.token = ''
      state.status = 'idle'
      state.error = 'Your session has expired. Please sign in again.'
      state.message = ''
      state.resetPayload = null
      clearStoredToken()
    },
    clearAuthMessage(state) {
      state.error = null
      state.message = ''
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.status = 'loading'
      state.error = null
      state.message = ''
    }

    builder
      .addCase(fetchCurrentUser.pending, pending)
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = 'authenticated'
        state.token = state.token || readStoredToken() || action.meta.arg || state.token
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.status = 'idle'
        state.error = action.payload || action.error.message || 'Unable to load session.'
      })
      .addCase(login.pending, pending)
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'authenticated'
        state.token = action.payload?.token || ''
        state.message = action.payload?.message || 'Login successful.'
        state.error = null
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'idle'
        state.error = action.payload || action.error.message || 'Login failed.'
      })
      .addCase(register.pending, pending)
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'authenticated'
        state.token = action.payload?.token || ''
        state.message = action.payload?.message || 'Registration successful.'
        state.error = null
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'idle'
        state.error = action.payload || action.error.message || 'Registration failed.'
      })
      .addCase(forgotPassword.pending, pending)
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.status = 'idle'
        state.message = action.payload?.message || 'Password reset instructions prepared.'
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.status = 'idle'
        state.error = action.payload || action.error.message || 'Unable to request password reset.'
      })
      .addCase(resetPassword.pending, pending)
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.status = 'idle'
        state.message = action.payload?.message || 'Password reset successful.'
        state.resetPayload = action.payload || null
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.status = 'idle'
        state.error = action.payload || action.error.message || 'Unable to reset password.'
      })
      .addCase(logout.pending, pending)
      .addCase(logout.fulfilled, (state) => {
        state.token = ''
        state.status = 'idle'
        state.error = null
        state.message = 'Signed out.'
        state.resetPayload = null
      })
      .addCase(logout.rejected, (state, action) => {
        state.token = ''
        state.status = 'idle'
        state.error = action.payload || action.error.message || 'Signed out.'
        state.message = ''
        state.resetPayload = null
      })
  },
})

export const { clearAuthState, sessionExpired, clearAuthMessage } = authSlice.actions
export default authSlice.reducer
