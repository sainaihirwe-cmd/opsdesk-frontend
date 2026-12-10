import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../services/api'
import { DEMO_MODE, getDemoUser } from '../services/demoService'

const AuthContext = createContext(null)
const allowedRoles = ['employee', 'support_staff', 'admin']

function getUserFromResponse(data) {
  return data?.user || data?.data?.user || data?.data || data
}

function hasValidRole(user) {
  return Boolean(user && allowedRoles.includes(user.role))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const restore = async () => {
      const token = localStorage.getItem('opsdesk_token')
      if (!token) { setLoading(false); return }
      if (DEMO_MODE && token.startsWith('demo-token-')) {
        try {
          const savedUser = JSON.parse(localStorage.getItem('opsdesk_user'))
          if (hasValidRole(savedUser)) setUser(savedUser)
          else {
            localStorage.removeItem('opsdesk_token')
            localStorage.removeItem('opsdesk_user')
          }
        } catch {
          localStorage.removeItem('opsdesk_token')
          localStorage.removeItem('opsdesk_user')
        }
        setLoading(false)
        return
      }
      try {
        const { data } = await api.get('/api/auth/me')
        const me = getUserFromResponse(data)
        if (!hasValidRole(me)) throw new Error('The authenticated user response did not include a supported role.')
        setUser(me)
        localStorage.setItem('opsdesk_user', JSON.stringify(me))
      } catch {
        localStorage.removeItem('opsdesk_token')
        localStorage.removeItem('opsdesk_user')
        setUser(null)
      } finally { setLoading(false) }
    }
    restore()
    const unauthorized = () => setUser(null)
    window.addEventListener('opsdesk:unauthorized', unauthorized)
    return () => window.removeEventListener('opsdesk:unauthorized', unauthorized)
  }, [])

  const login = async (credentials) => {
    if (DEMO_MODE) {
      const account = getDemoUser(credentials.email)
      if (!account || credentials.password !== account.password) throw new Error('DEMO_INVALID_CREDENTIALS')
      const nextUser = { id: `demo-${account.role}`, full_name: account.full_name, email: account.email, department: account.department, role: account.role }
      localStorage.setItem('opsdesk_token', `demo-token-${account.role}`)
      localStorage.setItem('opsdesk_user', JSON.stringify(nextUser))
      setUser(nextUser)
      return nextUser
    }
    const { data } = await api.post('/api/auth/login', credentials)
    if (!data?.token) throw new Error('The login response did not include an authentication token.')
    localStorage.setItem('opsdesk_token', data.token)
    let nextUser = getUserFromResponse(data)
    if (!hasValidRole(nextUser)) {
      try {
        const { data: meData } = await api.get('/api/auth/me')
        nextUser = getUserFromResponse(meData)
      } catch (error) {
        localStorage.removeItem('opsdesk_token')
        throw error
      }
    }
    if (!hasValidRole(nextUser)) {
      localStorage.removeItem('opsdesk_token')
      throw new Error('The authenticated user response did not include a supported role.')
    }
    localStorage.setItem('opsdesk_user', JSON.stringify(nextUser))
    setUser(nextUser)
    return nextUser
  }
  const register = (payload) => {
    if (DEMO_MODE) return Promise.resolve({ data: { message: 'Demo employee account ready', user: { ...payload, role: 'employee' } } })
    return api.post('/api/auth/register', { ...payload, role: 'employee' })
  }
  const logout = () => {
    localStorage.removeItem('opsdesk_token')
    localStorage.removeItem('opsdesk_user')
    setUser(null)
  }
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
