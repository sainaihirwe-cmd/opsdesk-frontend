import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, CircleDot, Clock3, PlusCircle, Ticket } from 'lucide-react'
import { api, errorMessage } from '../services/api'
import { DEMO_MODE, getDemoTickets } from '../services/demoService'
import { useAuth } from '../context/AuthContext'
import { PageHead, StatCard } from '../components/Common'
import { DashboardNotice, TicketRows } from '../components/DashboardShared'

export function EmployeeDashboard() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadTickets() {
      setLoading(true)
      setError('')
      if (DEMO_MODE) {
        const mine = getDemoTickets().filter((ticket) => ticket.created_by?.full_name === user?.full_name)
        if (active) { setTickets(mine); setLoading(false) }
        return
      }
      try {
        const { data } = await api.get('/api/tickets')
        const list = Array.isArray(data) ? data : data?.tickets || data?.data || []
        if (active) setTickets(Array.isArray(list) ? list : [])
      } catch (requestError) {
        if (active) setError(errorMessage(requestError))
      } finally {
        if (active) setLoading(false)
      }
    }
    loadTickets()
    return () => { active = false }
  }, [user?.id, user?.full_name])

  const counts = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter((ticket) => ticket.status === 'open').length,
    progress: tickets.filter((ticket) => ticket.status === 'in_progress').length,
    resolved: tickets.filter((ticket) => ticket.status === 'resolved' || ticket.status === 'closed').length,
  }), [tickets])

  return <>
    <PageHead title={`My dashboard${user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}`} subtitle="Your submitted support requests and their current status." action={<a className="primary-btn" href="/tickets/new"><PlusCircle size={17} /> Create ticket</a>} />
    {DEMO_MODE && <DashboardNotice demo>Demo mode is active. Sample tickets are shown, but live personal statistics are unavailable until the backend is connected.</DashboardNotice>}
    {error && <div className="error-banner">{error}</div>}
    <div className="stats-grid">
      <StatCard label="My tickets" value={DEMO_MODE || loading ? '—' : counts.total} icon={Ticket} />
      <StatCard label="Open" value={DEMO_MODE || loading ? '—' : counts.open} icon={CircleDot} tone="amber" />
      <StatCard label="In progress" value={DEMO_MODE || loading ? '—' : counts.progress} icon={Clock3} tone="cyan" />
      <StatCard label="Resolved or closed" value={DEMO_MODE || loading ? '—' : counts.resolved} icon={CheckCircle2} tone="green" />
    </div>
    {!loading && <section className="card">
      <div className="card-head"><div><h2>My tickets</h2><p>Requests returned for your authenticated account</p></div><a href="/tickets">View all</a></div>
      {loading ? <div className="table-skeleton"><div /><div /><div /></div> : <TicketRows tickets={tickets} columns="employee" emptyTitle="No personal tickets" emptyText="Create a ticket when you need support." />}
    </section>}
    {loading && <div className="card table-skeleton"><div /><div /><div /></div>}
  </>
}
