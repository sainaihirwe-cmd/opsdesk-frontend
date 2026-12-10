import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import TicketManagementActions from './TicketManagementActions'

const ticket = { id: 'ticket-1', title: 'Example ticket', description: 'Example description', department: 'IT', priority: 'medium', status: 'open' }

describe('ticket management action menu', () => {
  afterEach(cleanup)

  it('shows admin edit, assignment, status, and delete actions', () => {
    render(<TicketManagementActions ticket={ticket} role="admin" />)
    fireEvent.click(screen.getByRole('button', { name: /ticket actions/i }))

    expect(screen.getByText('Edit fields')).toBeTruthy()
    expect(screen.getByText('Assign / reassign')).toBeTruthy()
    expect(screen.getByLabelText('Change status')).toBeTruthy()
    expect(screen.getByText('Delete ticket')).toBeTruthy()
  })

  it('opens the full edit form and delete confirmation', () => {
    render(<TicketManagementActions ticket={ticket} role="admin" />)
    fireEvent.click(screen.getByRole('button', { name: /ticket actions/i }))
    fireEvent.click(screen.getByText('Edit fields'))
    expect(screen.getByLabelText('Title')).toBeTruthy()
    expect(screen.getByLabelText('Description')).toBeTruthy()
    expect(screen.getByLabelText('Department')).toBeTruthy()
    expect(screen.getByLabelText('Priority')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }))
    fireEvent.click(screen.getByRole('button', { name: /ticket actions/i }))
    fireEvent.click(screen.getByText('Delete ticket'))
    expect(screen.getByRole('alertdialog')).toBeTruthy()
    expect(screen.getByText(/cannot be undone/i)).toBeTruthy()
  })

  it('does not expose delete to support or management actions to employees', () => {
    const { rerender } = render(<TicketManagementActions ticket={ticket} role="support_staff" />)
    fireEvent.click(screen.getByRole('button', { name: /ticket actions/i }))
    expect(screen.getByText('Edit fields')).toBeTruthy()
    expect(screen.queryByText('Delete ticket')).toBeNull()

    rerender(<TicketManagementActions ticket={ticket} role="employee" />)
    expect(screen.queryByRole('button', { name: /ticket actions/i })).toBeNull()
  })
})
