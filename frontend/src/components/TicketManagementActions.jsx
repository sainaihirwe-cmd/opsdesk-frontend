import { useState } from 'react'
import { MoreHorizontal, Pencil, UserRoundPlus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { api, dataFrom, errorMessage } from '../services/api'
import { DEMO_MODE, DEMO_USERS, getDemoTickets, saveDemoTickets } from '../services/demoService'
import { assigneeId, eligibleSupportUsers, personId } from './DashboardShared'

const departments = ['IT', 'Operations', 'Fleet', 'Finance', 'HR', 'Customer Support']
const priorities = ['low', 'medium', 'high', 'critical']
const statuses = ['open', 'in_progress', 'resolved', 'closed']

export function ticketActionsForRole(role) {
  if (!['support_staff', 'admin'].includes(role)) return []
  return role === 'admin' ? ['edit', 'assign', 'status', 'delete'] : ['edit', 'assign', 'status']
}

export default function TicketManagementActions({ ticket, role, onChanged, onDeleted }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dialog, setDialog] = useState('')
  const [busy, setBusy] = useState(false)
  const [editValues, setEditValues] = useState({
    title: ticket.title || ticket.subject || '',
    description: ticket.description || '',
    department: ticket.department || 'IT',
    priority: ticket.priority || 'medium',
  })
  const [assignees, setAssignees] = useState([])
  const [selectedAssignee, setSelectedAssignee] = useState(String(assigneeId(ticket) || ''))
  const actions = ticketActionsForRole(role)

  if (!actions.length) return null

  const refresh = async () => {
    if (onChanged) await onChanged()
  }

  const updateTicket = async (payload) => {
    const id = ticket.id || ticket._id || ticket.ticket_id
    if (DEMO_MODE) {
      saveDemoTickets(getDemoTickets().map((item) =>
        String(item.id || item._id || item.ticket_id) === String(id)
          ? { ...item, ...payload, updated_at: new Date().toISOString() }
          : item
      ))
      return
    }
    await api.patch(`/api/tickets/${id}`, payload)
  }

  const saveEdit = async (event) => {
    event.preventDefault()
    if (!editValues.title.trim() || !editValues.description.trim()) {
      toast.error('Ticket title and description are required.')
      return
    }
    setBusy(true)
    try {
      await updateTicket({
        title: editValues.title.trim(),
        description: editValues.description.trim(),
        department: editValues.department,
        priority: editValues.priority,
      })
      toast.success(DEMO_MODE ? 'Demo ticket updated' : 'Ticket updated')
      setDialog('')
      await refresh()
    } catch (error) {
      toast.error(`${errorMessage(error)} Confirm that the backend permits ticket field edits through PATCH /api/tickets/:id.`)
    } finally {
      setBusy(false)
    }
  }

  const changeStatus = async (event) => {
    const status = event.target.value
    setBusy(true)
    try {
      await updateTicket({ status })
      toast.success(DEMO_MODE ? 'Demo ticket status updated' : 'Ticket status updated')
      setMenuOpen(false)
      await refresh()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  const openAssignDialog = async () => {
    setMenuOpen(false)
    setBusy(true)
    try {
      if (DEMO_MODE) {
        setAssignees(eligibleSupportUsers(DEMO_USERS))
      } else {
        const response = await api.get('/api/users')
        const users = dataFrom(response)
        setAssignees(eligibleSupportUsers(Array.isArray(users) ? users : []))
      }
      setSelectedAssignee(String(assigneeId(ticket) || ''))
      setDialog('assign')
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  const saveAssignment = async (event) => {
    event.preventDefault()
    if (!selectedAssignee) {
      toast.error('Select an eligible support user.')
      return
    }
    const id = ticket.id || ticket._id || ticket.ticket_id
    setBusy(true)
    try {
      if (DEMO_MODE) {
        const assignee = assignees.find((person) => String(personId(person)) === String(selectedAssignee))
        saveDemoTickets(getDemoTickets().map((item) =>
          String(item.id || item._id || item.ticket_id) === String(id)
            ? { ...item, assigned_to: assignee, updated_at: new Date().toISOString() }
            : item
        ))
      } else {
        await api.patch(`/api/tickets/${id}/assign`, { assigned_to: selectedAssignee })
      }
      toast.success(DEMO_MODE ? 'Demo ticket assigned' : 'Ticket assigned')
      setDialog('')
      await refresh()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  const deleteTicket = async () => {
    const id = ticket.id || ticket._id || ticket.ticket_id
    setBusy(true)
    try {
      if (DEMO_MODE) {
        saveDemoTickets(getDemoTickets().filter((item) => String(item.id || item._id || item.ticket_id) !== String(id)))
      } else {
        await api.delete(`/api/tickets/${id}`)
      }
      toast.success(DEMO_MODE ? 'Demo ticket deleted' : 'Ticket deleted')
      setDialog('')
      if (onDeleted) await onDeleted()
      else await refresh()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return <div className="ticket-action-menu">
    <button className="icon-btn" type="button" aria-label={`Ticket actions for ${ticket.title || ticket.subject || ticket.ticket_id}`} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><MoreHorizontal size={18}/></button>
    {menuOpen && <div className="ticket-action-dropdown">
      {actions.includes('edit') && <button type="button" onClick={() => { setEditValues({ title: ticket.title || ticket.subject || '', description: ticket.description || '', department: ticket.department || 'IT', priority: ticket.priority || 'medium' }); setDialog('edit'); setMenuOpen(false) }}><Pencil size={15}/> Edit fields</button>}
      {actions.includes('assign') && <button type="button" disabled={busy} onClick={openAssignDialog}><UserRoundPlus size={15}/> Assign / reassign</button>}
      {actions.includes('status') && <label className="ticket-status-action">Change status<select disabled={busy} value={ticket.status || 'open'} onChange={changeStatus}>{statuses.map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}</select></label>}
      {actions.includes('delete') && <button type="button" className="menu-danger" onClick={() => { setDialog('delete'); setMenuOpen(false) }}><Trash2 size={15}/> Delete ticket</button>}
    </div>}

    {dialog && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setDialog('') }}>
      {dialog === 'edit' && <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="edit-ticket-heading">
        <div className="modal-heading"><div><h2 id="edit-ticket-heading">Edit ticket</h2><p>Update the ticket fields allowed by your backend permissions.</p></div><button className="icon-btn" type="button" aria-label="Close dialog" disabled={busy} onClick={() => setDialog('')}>×</button></div>
        <form onSubmit={saveEdit} className="ticket-edit-form">
          <label>Title<input required maxLength={120} value={editValues.title} onChange={(event) => setEditValues({ ...editValues, title: event.target.value })}/></label>
          <label>Description<textarea required rows={5} value={editValues.description} onChange={(event) => setEditValues({ ...editValues, description: event.target.value })}/></label>
          <div className="form-grid"><label>Department<select value={editValues.department} onChange={(event) => setEditValues({ ...editValues, department: event.target.value })}>{departments.map((department) => <option key={department}>{department}</option>)}</select></label>
            <label>Priority<select value={editValues.priority} onChange={(event) => setEditValues({ ...editValues, priority: event.target.value })}>{priorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}</select></label></div>
          <div className="form-actions"><button type="button" className="ghost-btn" disabled={busy} onClick={() => setDialog('')}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button></div>
        </form>
      </section>}
      {dialog === 'assign' && <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="assign-ticket-heading">
        <div className="modal-heading"><div><h2 id="assign-ticket-heading">Assign ticket</h2><p>Choose an eligible support user returned by the user API.</p></div><button className="icon-btn" type="button" aria-label="Close dialog" disabled={busy} onClick={() => setDialog('')}>×</button></div>
        <form onSubmit={saveAssignment} className="ticket-edit-form">        <label>Assignee<select required value={selectedAssignee} onChange={(event) => setSelectedAssignee(event.target.value)}><option value="">Select a support user</option>{assignees.map((person) => <option key={personId(person)} value={personId(person)}>{person.full_name || person.name || person.email} ({person.role.replace('_', ' ')})</option>)}</select></label>
          {!assignees.length && <p className="form-hint">The backend did not return any eligible support users.</p>}
          <div className="form-actions"><button type="button" className="ghost-btn" disabled={busy} onClick={() => setDialog('')}>Cancel</button><button className="primary-btn" disabled={busy || !assignees.length}>{busy ? 'Assigning...' : 'Confirm assignment'}</button></div>
        </form>
      </section>}
      {dialog === 'delete' && <section className="modal-card confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="delete-ticket-heading">
        <div className="confirm-icon"><Trash2 size={22}/></div><h2 id="delete-ticket-heading">Delete this ticket?</h2><p>This permanently deletes “{ticket.title || ticket.subject || 'this ticket'}”. This action cannot be undone.</p>
        <div className="form-actions"><button type="button" className="ghost-btn" disabled={busy} onClick={() => setDialog('')}>Cancel</button><button type="button" className="danger-btn" disabled={busy} onClick={deleteTicket}>{busy ? 'Deleting...' : 'Delete ticket'}</button></div>
      </section>}
    </div>}
  </div>
}
