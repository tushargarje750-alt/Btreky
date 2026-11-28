import { createContext, useCallback, useContext, useMemo, useReducer } from 'react'
import { request } from '../api'

const AuthContext = createContext()

const USER_KEY = 'btreky_user'
const TOKEN_KEY = 'btreky_token'

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.payload.user, token: action.payload.token, authModal: null }
    case 'LOGOUT':
      return { ...state, user: null, token: null }
    case 'OPEN_AUTH':
      // If the form is already open, keep the first notice (e.g. "session expired").
      if (state.authModal) return state
      return { ...state, authModal: { notice: action.payload || '' } }
    case 'CLOSE_AUTH':
      return { ...state, authModal: null }
    default:
      return state
  }
}

// True when the JWT's exp claim is in the past, or the token can't be read.
const isTokenExpired = token => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

const clearStorage = () => {
  try {
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // storage unavailable (private mode, blocked cookies)
  }
}

const getInitialState = () => {
  const loggedOut = { user: null, token: null, authModal: null }
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    const user = JSON.parse(localStorage.getItem(USER_KEY))
    if (!token || !user || isTokenExpired(token)) {
      clearStorage()
      return loggedOut
    }
    return { user, token, authModal: null }
  } catch {
    clearStorage()
    return loggedOut
  }
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, undefined, getInitialState)

  const login = useCallback((user, token) => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      // still logged in for this tab
    }
    dispatch({ type: 'LOGIN', payload: { user, token } })
  }, [])

  const logout = useCallback(() => {
    clearStorage()
    dispatch({ type: 'LOGOUT' })
  }, [])

  const openAuth = useCallback(notice => dispatch({ type: 'OPEN_AUTH', payload: notice }), [])
  const closeAuth = useCallback(() => dispatch({ type: 'CLOSE_AUTH' }), [])

  // Calls the API with the current token. If the server says the token is no
  // longer valid, log out and ask the user to sign in again.
  const authFetch = useCallback(
    async (path, options = {}) => {
      const result = await request(path, { ...options, token: state.token })
      if (result.status === 401 && state.token) {
        logout()
        openAuth('Your session has expired. Please log in again.')
      }
      return result
    },
    [state.token, logout, openAuth]
  )

  const value = useMemo(
    () => ({
      user: state.user,
      token: state.token,
      authModal: state.authModal,
      login,
      logout,
      openAuth,
      closeAuth,
      authFetch,
    }),
    [state, login, logout, openAuth, closeAuth, authFetch]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
