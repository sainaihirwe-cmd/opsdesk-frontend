export const DASHBOARD_PATHS = Object.freeze({
  employee: '/employee/dashboard',
  support_staff: '/support/dashboard',
  admin: '/admin/dashboard',
})

export function dashboardPathForRole(role) {
  return DASHBOARD_PATHS[role] || null
}

export function canAccessRole(userRole, allowedRoles) {
  return Array.isArray(allowedRoles) && allowedRoles.includes(userRole)
}
