import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'

vi.mock('../services/api', () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
  },
}))

vi.mock('../services/demoService', () => ({
  DEMO_MODE: false,
  getDemoUser: vi.fn(),
}))

import { api } from '../services/api'
import { AuthProvider, useAuth } from './AuthContext'

const accounts = [
  { email: 'employee@example.test', role: 'employee' },
  { email: 'support@example.test', role: 'support_staff' },
  { email: 'admin@example.test', role: 'admin' },
]

function AuthHarness({ email }) {
  const { login, user } = useAuth()
  return <>
    <button onClick={() => login({ email, password: 'valid-password' }).catch(() => {})}>Sign in</button>
    <output>{user?.role || 'signed out'}</output>
  </>
}

describe('backend authentication roles', () => {
  afterEach(() => {
    cleanup()
    localStorage.clear()
    vi.clearAllMocks()
  })

  it.each(accounts)('uses the role returned by the backend for $role', async ({ email, role }) => {
    api.post.mockResolvedValue({
      data: {
        token: 'backend-issued-token',
        user: { id: `account-${role}`, email, role },
      },
    })

    render(<AuthProvider><AuthHarness email={email} /></AuthProvider>)
    fireEvent.click(screen.getByText('Sign in'))

    await waitFor(() => expect(screen.getByText(role)).toBeTruthy())
    expect(api.post).toHaveBeenCalledWith('/api/auth/login', { email, password: 'valid-password' })
    expect(localStorage.getItem('opsdesk_token')).toBe('backend-issued-token')
  })

  it('loads the role from /api/auth/me when login does not include a user role', async () => {
    api.post.mockResolvedValue({ data: { token: 'backend-issued-token', user: { id: 'account-1' } } })
    api.get.mockResolvedValue({ data: { user: { id: 'account-1', role: 'support_staff' } } })

    render(<AuthProvider><AuthHarness email="support@example.test" /></AuthProvider>)
    fireEvent.click(screen.getByText('Sign in'))

    await waitFor(() => expect(screen.getByText('support_staff')).toBeTruthy())
    expect(api.get).toHaveBeenCalledWith('/api/auth/me')
  })

  it('does not authenticate if neither backend response includes a supported role', async () => {
    api.post.mockResolvedValue({ data: { token: 'backend-issued-token', user: { id: 'account-1', role: 'unknown' } } })
    api.get.mockResolvedValue({ data: { user: { id: 'account-1', role: 'unknown' } } })

    render(<AuthProvider><AuthHarness email="unknown@example.test" /></AuthProvider>)
    fireEvent.click(screen.getByText('Sign in'))

    await waitFor(() => expect(screen.getByText('signed out')).toBeTruthy())
    expect(localStorage.getItem('opsdesk_token')).toBeNull()
  })
})
