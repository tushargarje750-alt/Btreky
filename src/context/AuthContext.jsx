import { createContext, useContext, useReducer } from 'react'

const AuthContext = createContext()

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return { user: action.payload.user, token: action.payload.token }
    case 'LOGOUT':
      return { user: null, token: null }
    default:
      return state
  }
}

const getInitialState = () => ({
  user: JSON.parse(localStorage.getItem('btreky_user')),
  token: localStorage.getItem('btreky_token'),
})

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, getInitialState())

  const login = (user, token) => {
    localStorage.setItem('btreky_user', JSON.stringify(user))
    localStorage.setItem('btreky_token', token)
    dispatch({ type: 'LOGIN', payload: { user, token } })
  }

  const logout = () => {
    localStorage.removeItem('btreky_user')
    localStorage.removeItem('btreky_token')
    dispatch({ type: 'LOGOUT' })
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
