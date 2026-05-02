import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = sessionStorage.getItem('access_token')
    return token ? { token } : null
  })

  const login = async (usua_nombre, password) => {
    const res = await api.post('/api/token/', { usua_nombre, password })
    sessionStorage.setItem('access_token', res.data.access)
    sessionStorage.setItem('refresh_token', res.data.refresh)
    setUser({ token: res.data.access })
    return res.data
  }

  const logout = () => {
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('refresh_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}