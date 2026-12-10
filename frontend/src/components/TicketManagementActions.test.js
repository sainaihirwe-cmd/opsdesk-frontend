import { describe, expect, it } from 'vitest'
import { ticketActionsForRole } from './TicketManagementActions'

describe('ticket management actions by role', () => {
  it('exposes all supported UI actions to administrators', () => {
    expect(ticketActionsForRole('admin')).toEqual(['edit', 'assign', 'status', 'delete'])
  })

  it('withholds delete from support staff and management actions from employees', () => {
    expect(ticketActionsForRole('support_staff')).toEqual(['edit', 'assign', 'status'])
    expect(ticketActionsForRole('employee')).toEqual([])
  })
})
