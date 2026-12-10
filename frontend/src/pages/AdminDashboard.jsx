import { useEffect, useState } from 'react'
import { BarChart3, ClipboardCheck, ShieldCheck, Ticket, Users } from 'lucide-react'
import { api, dataFrom, errorMessage } from '../services/api'
import { DEMO_MODE, DEMO_USERS, getDemoTickets } from '../services/demoService'
import { PageHead, StatCard } from '../components/Common'
import { DashboardNotice, DistributionChart, distributionFrom, summaryMetric, TicketRows } from '../components/DashboardShared'
import TicketManagementActions from '../components/TicketManagementActions'

export function AdminDashboard() {
  const [summary, setSummary] = useState(null)
  const [tickets, setTickets] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      if (DEMO_MODE) {
        if (active) {
          setSummary(null)
          setTickets(getDemoTickets())
          setUsers(DEMO_USERS)
          setLoading(false)
        }
        return
      }
      try {
        const [summaryResponse, ticketsResponse, usersResponse] = await Promise.all([
          api.get('/api/dashboard/summary'),
          api.get('/api/tickets'),
          api.get('/api/users'),
        ])
        const summaryData = dataFrom(summaryResponse)
        const ticketData = ticketsResponse.data
        const userData = dataFrom(usersResponse)
        if (active) {
          setSummary(summaryData)
          setTickets(Array.isArray(ticketData) ? ticketData : ticketData?.tickets || ticketData?.data || [])
          setUsers(Array.isArray(userData) ? userData : [])
        }
      } catch (requestError) {
        if (active) setError(errorMessage(requestError))
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [refreshKey])

  const byStatus = distributionFrom(summary, ['byStatus', 'ticketsByStatus', 'statusDistribution', 'status'])
  const byPriority = distributionFrom(summary, ['byPriority', 'ticketsByPriority', 'priorityDistribution', 'priority'])
  const byDepartment = distributionFrom(summary, ['byDepartment', 'ticketsByDepartment', 'departmentDistribution', 'department'])

  return <>
    <PageHead title="Administration overview" subtitle="System-wide ticket, user, and service metrics." action={<a className="primary-btn" href="/users"><Users size={17} /> Manage users</a>} />
    {DEMO_MODE && <DashboardNotice demo>Demo mode is active. Sample records are shown for navigation only; statistics and distributions are not generated from demo data.</DashboardNotice>}
    {error && <div className="error-banner">{error}</div>}
    <div className="stats-grid">
      <StatCard label="System tickets" value={DEMO_MODE || loading ? '—' : summaryMetric(summary, ['total', 'totalTickets', 'total_tickets'])} icon={Ticket} />
      <StatCard label="Unresolved" value={DEMO_MODE || loading ? '—' : summaryMetric(summary, ['unresolved', 'unresolvedTickets', 'unresolved_tickets'])} icon={ClipboardCheck} tone="amber" />
      <StatCard label="Resolved" value={DEMO_MODE || loading ? '—' : summaryMetric(summary, ['resolved', 'resolvedTickets', 'resolved_tickets'])} icon={ShieldCheck} tone="green" />
      <StatCard label="Users" value={DEMO_MODE || loading ? '—' : users.length} icon={Users} tone="cyan" />
    </div>
    <div className="analytics-grid">
      <AdminDistribution title="Tickets by status" data={byStatus} loading={loading} />
      <AdminDistribution title="Tickets by priority" data={byPriority} loading={loading} />
      <AdminDistribution title="Tickets by department" data={byDepartment} loading={loading} />
    </div>
    <div className="admin-management-grid">
      <section className="card"><div className="card-head"><div><h2>Ticket management</h2><p>Recent tickets from the ticket API</p></div><a href="/tickets/all">Manage tickets</a></div>{loading ? <div className="table-skeleton"><div /><div /><div /></div> : <TicketRows tickets={tickets.slice(0, 6)} actions={(ticket) => <TicketManagementActions ticket={ticket} role="admin" onChanged={() => setRefreshKey((key) => key + 1)} />} emptyTitle="No tickets available" emptyText="Ticket records returned by the backend will appear here." />}</section>
      <section className="card admin-shortcuts"><div className="card-head"><div><h2>Administration</h2><p>Authorized management areas</p></div></div>
        <div className="admin-user-overview"><div className="admin-user-overview-head"><strong>User management overview</strong><a href="/users">View all</a></div>{users.slice(0, 4).map((person) => <div className="admin-user-row" key={person.id || person._id || person.email}><span className="admin-user-avatar">{(person.full_name || person.name || person.email || '?').slice(0, 1).toUpperCase()}</span><span><strong>{person.full_name || person.name || 'User'}</strong><small>{person.email || '—'}</small></span><em>{person.role?.replace('_', ' ') || '—'}</em></div>)}{!users.length && <p className="muted admin-no-users">No users returned by the backend.</p>}</div>
        <a className="quick-action" href="/users"><Users/><div><strong>User directory</strong><span>Review user accounts</span></div><span className="shortcut-arrow">›</span></a>
        <a className="quick-action" href="/users"><ShieldCheck/><div><strong>Role management</strong><span>Change roles through the user manager</span></div><span className="shortcut-arrow">›</span></a>
        <a className="quick-action" href="/reports"><BarChart3/><div><strong>Reports</strong><span>View backend-provided analytics</span></div><span className="shortcut-arrow">›</span></a>
      </section>
    </div>
  </>
}

function AdminDistribution({ title, data, loading }) {
  return <DistributionChart title={title} data={data} loading={loading} kind={title.includes('department') || title.includes('priority') ? 'bar' : 'pie'} />
}
