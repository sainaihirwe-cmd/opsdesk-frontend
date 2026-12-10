import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const authState = vi.hoisted(() => ({ user: null, loading: false }))

vi.mock('./context/AuthContext', () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => authState,
}))

import { ProtectedRoute } from './App'

function renderProtectedPath(role, path, allowedRoles) {
  authState.user = { role }
  return render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path={path} element={<ProtectedRoute roles={allowedRoles}><p>authorized content</p></ProtectedRoute>} />
    <Route path="/unauthorized" element={<p>access denied</p>} />
  </Routes></MemoryRouter>)
}

describe('protected dashboard routes', () => {
  afterEach(cleanup)

  beforeEach(() => {
    authState.loading = false
  })

  it.each([
    ['employee', '/employee/dashboard', ['employee']],
    ['support_staff', '/support/dashboard', ['support_staff']],
    ['admin', '/admin/dashboard', ['admin']],
  ])('allows the %s account into its own dashboard route', (role, path, allowedRoles) => {
    renderProtectedPath(role, path, allowedRoles)
    expect(screen.getByText('authorized content')).toBeTruthy()
  })

  it('redirects an account away from another role dashboard', () => {
    renderProtectedPath('support_staff', '/admin/dashboard', ['admin'])
    expect(screen.getByText('access denied')).toBeTruthy()
  })
})
