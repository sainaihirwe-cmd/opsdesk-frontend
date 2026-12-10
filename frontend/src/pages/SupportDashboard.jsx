import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, CircleDot, ClipboardCheck, Ticket, Clock3 } from 'lucide-react'
import { toast } from 'sonner'
import { api, dataFrom, errorMessage } from '../services/api'
import { DEMO_MODE, DEMO_USERS, getDemoTickets, saveDemoTickets } from '../services/demoService'
import { useAuth } from '../context/AuthContext'
import { PageHead, StatCard } from '../components/Common'
import { assigneeId, DashboardNotice, eligibleSupportUsers, personId, TicketRows } from '../components/DashboardShared'

export function SupportDashboard() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [users, setUsers] = useState([])
  const [selectedAssignees, setSelectedAssignees] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    if (DEMO_MODE) {
      setTickets(getDemoTickets())
      setUsers(eligibleSupportUsers(DEMO_USERS))
      setLoading(false)
      return
    }
    try {
      const [ticketResponse, userResponse] = await Promise.all([
        api.get('/api/tickets'),
        api.get('/api/users'),
      ])
      const ticketData = ticketResponse.data
      const userData = dataFrom(userResponse)
      const ticketList = Array.isArray(ticketData) ? ticketData : ticketData?.tickets || ticketData?.data || []
      setTickets(Array.isArray(ticketList) ? ticketList : [])
      setUsers(eligibleSupportUsers(Array.isArray(userData) ? userData : []))
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const assignedToMe = useMemo(() => tickets.filter((ticket) => String(assigneeId(ticket)) === String(user?.id || user?._id)), [tickets, user?.id, user?._id])
  const unassigned = useMemo(() => tickets.filter((ticket) => !assigneeId(ticket)), [tickets])
  const urgent = useMemo(() => tickets.filter((ticket) => ['critical', 'high'].includes(ticket.priority)), [tickets])
  const openCount = tickets.filter((ticket) => ticket.status === 'open').length
  const unresolvedCount = tickets.filter((ticket) => ['open', 'in_progress'].includes(ticket.status)).length
  const resolvedCount = tickets.filter((ticket) => ['resolved', 'closed'].includes(ticket.status)).length
  const latest = useMemo(() => [...tickets].sort((a, b) => new Date(b.updated_at || b.updatedAt || b.created_at || 0) - new Date(a.updated_at || a.updatedAt || a.created_at || 0)).slice(0, 8), [tickets])

  async function changeStatus(ticket, status) {
    if (DEMO_MODE) {
      saveDemoTickets(tickets.map((item) => String(item.id) === String(ticket.id) ? { ...item, status, updated_at: new Date().toISOString() } : item))
      toast.success('Demo ticket status updated')
      await load()
      return
    }
    try {
      await api.patch(`/api/tickets/${ticket.id || ticket._id}`, { status })
      toast.success('Ticket status updated')
      await load()
    } catch (requestError) {
      toast.error(errorMessage(requestError))
    }
  }

  async function assign(ticket) {
    const assignee = selectedAssignees[ticket.id || ticket._id] || assigneeId(ticket)
    if (!assignee) return toast.error('Choose an eligible support user first.')
    if (DEMO_MODE) {
      const person = users.find((item) => String(personId(item)) === String(assignee))
      saveDemoTickets(tickets.map((item) => String(item.id) === String(ticket.id) ? { ...item, assigned_to: person, updated_at: new Date().toISOString() } : item))
      toast.success('Demo ticket assigned')
      await load()
      return
    }
    try {
      await api.patch(`/api/tickets/${ticket.id || ticket._id}/assign`, { assigned_to: assignee })
      toast.success('Ticket assigned')
      await load()
    } catch (requestError) {
      toast.error(errorMessage(requestError))
    }
  }

  return <>
    <PageHead title="Support operations" subtitle="Triage the queue, manage assignments, and keep requests moving." action={<a className="primary-btn" href="/tickets/all"><ClipboardCheck size={17} /> All tickets</a>} />
    {DEMO_MODE && <DashboardNotice demo>Demo mode is active. Queue entries are sample tickets; live operational statistics require the backend.</DashboardNotice>}
    {error && <div className="error-banner">{error}</div>}
    <div className="stats-grid">
      <StatCard label="All tickets" value={DEMO_MODE || loading ? '—' : tickets.length} icon={Ticket} />
      <StatCard label="Unresolved" value={DEMO_MODE || loading ? '—' : unresolvedCount} icon={Clock3} tone="amber" />
      <StatCard label="Resolved / closed" value={DEMO_MODE || loading ? '—' : resolvedCount} icon={CheckCircle2} tone="green" />
      <StatCard label="Open" value={DEMO_MODE || loading ? '—' : openCount} icon={CircleDot} tone="cyan" />
    </div>
    <div className="support-summary-grid">
      <section className="card"><div className="card-head"><div><h2>My assigned tickets</h2><p>Tickets currently assigned to your authenticated account</p></div><span className="summary-count">{DEMO_MODE || loading ? '—' : assignedToMe.length}</span></div>{loading ? <div className="table-skeleton"><div /><div /></div> : <TicketRows tickets={assignedToMe} emptyTitle="No assigned tickets" emptyText="Tickets assigned to you will appear here." />}</section>
      <section className="card"><div className="card-head"><div><h2>Unassigned queue</h2><p>Requests awaiting an eligible assignee</p></div><span className="summary-count">{DEMO_MODE || loading ? '—' : unassigned.length}</span></div>{loading ? <div className="table-skeleton"><div /><div /></div> : <TicketRows tickets={unassigned.slice(0, 5)} emptyTitle="Queue is clear" emptyText="There are no unassigned tickets." />}</section>
    </div>
    <section className="card support-activity">
      <div className="card-head"><div><h2>Recent support activity</h2><p>Latest ticket updates returned by the tickets API</p></div><a href="/tickets/all">Open ticket manager</a></div>
      {loading ? <div className="table-skeleton"><div /><div /><div /></div> : <TicketRows tickets={latest} actions={(ticket) => <div className="ticket-controls">
        <select aria-label={`Set status for ${ticket.title || ticket.ticket_id}`} value={ticket.status || 'open'} onChange={(event) => changeStatus(ticket, event.target.value)}>
          <option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option>
        </select>
        <select aria-label={`Select assignee for ${ticket.title || ticket.ticket_id}`} value={selectedAssignees[ticket.id || ticket._id] || assigneeId(ticket)} onChange={(event) => setSelectedAssignees((previous) => ({ ...previous, [ticket.id || ticket._id]: event.target.value }))}>
          <option value="">Unassigned</option>{users.map((person) => <option key={personId(person)} value={personId(person)}>{person.full_name || person.name || person.email}</option>)}
        </select>
        <button className="secondary-btn" onClick={() => assign(ticket)}>Assign</button>
      </div>} emptyTitle="No recent tickets" emptyText="Ticket updates returned by the backend will appear here." />}
    </section>
    <section className="card support-urgent">
      <div className="card-head"><div><h2>Critical and high priority</h2><p>Tickets that may need immediate attention</p></div><span className="summary-count">{DEMO_MODE || loading ? '—' : urgent.length}</span></div>
      {loading ? <div className="table-skeleton"><div /><div /></div> : <TicketRows tickets={urgent} emptyTitle="No urgent tickets" emptyText="No critical or high-priority tickets were returned." />}
    </section>
  </>
}
