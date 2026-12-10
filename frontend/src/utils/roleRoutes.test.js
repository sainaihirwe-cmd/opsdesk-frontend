import { describe, expect, it } from 'vitest'
import { canAccessRole, dashboardPathForRole } from './roleRoutes'

describe('role dashboard routing', () => {
  it.each([
    ['employee', '/employee/dashboard'],
    ['support_staff', '/support/dashboard'],
    ['admin', '/admin/dashboard'],
  ])('routes %s to its own dashboard', (role, path) => {
    expect(dashboardPathForRole(role)).toBe(path)
  })

  it('does not grant a dashboard to unknown roles', () => {
    expect(dashboardPathForRole('superuser')).toBeNull()
    expect(canAccessRole('support_staff', ['admin'])).toBe(false)
    expect(canAccessRole('admin', ['admin'])).toBe(true)
  })
})
