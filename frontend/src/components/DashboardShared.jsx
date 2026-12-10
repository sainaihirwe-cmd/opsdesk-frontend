import { BarChart3, Ticket } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState, PriorityBadge, StatusBadge, formatDate, priorityOf, statusOf, ticketId, titleOf } from './Common'

export function ticketsFromResponse(response) {
  const data = response?.data
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.tickets)) return data.tickets
  if (Array.isArray(data?.data)) return data.data
  return []
}

export function summaryMetric(summary, keys) {
  for (const key of keys) {
    const value = summary?.[key]
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return '—'
}

export function distributionFrom(summary, keys) {
  for (const key of keys) {
    const value = summary?.[key]
    if (Array.isArray(value)) {
      return value.flatMap((item) => {
        const name = item?.name || item?.status || item?.priority || item?.department
        const count = item?.value ?? item?.count
        return name != null && typeof count === 'number' ? [{ name: String(name), value: count }] : []
      })
    }
    if (value && typeof value === 'object') {
      return Object.entries(value).flatMap(([name, count]) =>
        typeof count === 'number' && Number.isFinite(count) ? [{ name, value: count }] : []
      )
    }
  }
  return []
}

export function DashboardNotice({ demo = false, children }) {
  return <div className={demo ? 'demo-dashboard-notice' : 'dashboard-note'}>{children}</div>
}

export function TicketRows({ tickets, emptyTitle = 'No tickets found', emptyText = 'Tickets returned by the backend will appear here.', columns = 'standard', actions }) {
  if (!tickets.length) return <EmptyState icon={Ticket} title={emptyTitle} text={emptyText} />
  return <div className="table-wrap"><table>
    <thead><tr><th>ID</th><th>Title</th><th>Department</th><th>Priority</th><th>Status</th>{columns !== 'employee' && <th>Assignee</th>}<th>Updated</th>{actions && <th>Manage</th>}</tr></thead>
    <tbody>{tickets.map((ticket) => <tr key={ticket.id || ticket._id || ticket.ticket_id}>
      <td className="mono">#{ticketId(ticket)}</td>
      <td><a className="ticket-title-link" href={`/tickets/${ticket.id || ticket._id || ticket.ticket_id}`}>{titleOf(ticket)}</a></td>
      <td>{ticket.department || '—'}</td>
      <td><PriorityBadge value={priorityOf(ticket)} /></td>
      <td><StatusBadge value={statusOf(ticket)} /></td>
      {columns !== 'employee' && <td>{ticket.assigned_to?.full_name || ticket.assigned_to?.name || ticket.assignedTo?.full_name || (typeof ticket.assigned_to === 'string' ? 'Assigned' : 'Unassigned')}</td>}
      <td>{formatDate(ticket.updated_at || ticket.updatedAt || ticket.created_at || ticket.createdAt)}</td>
      {actions && <td>{actions(ticket)}</td>}
    </tr>)}</tbody>
  </table></div>
}

export function DistributionChart({ title, data, kind = 'pie', loading = false }) {
  const colors = ['#2563eb', '#f59e0b', '#16a34a', '#06b6d4', '#94a3b8', '#1e3a5f']
  return <section className="card chart-card">
    <div className="card-head"><div><h2>{title}</h2><p>Values returned by the dashboard API</p></div></div>
    {loading ? <div className="table-skeleton"><div /><div /><div /></div> : data.length ? <ResponsiveContainer width="100%" height={245}>
      {kind === 'bar'
        ? <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 8 }}><CartesianGrid stroke="#edf2f7" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="value" fill="#2563eb" radius={[5, 5, 0, 0]} /></BarChart>
        : <PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={3}>{data.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}</Pie><Tooltip /></PieChart>}
    </ResponsiveContainer> : <EmptyState icon={BarChart3} title="No distribution data" text="The backend summary did not include this distribution." />}
  </section>
}

export function assigneeId(ticket) {
  const assignee = ticket?.assigned_to ?? ticket?.assignedTo
  if (assignee && typeof assignee === 'object') return assignee.id || assignee._id || assignee.user_id || ''
  return assignee || ''
}

export function eligibleSupportUsers(users) {
  return users.filter((user) => ['support_staff', 'admin'].includes(user.role) && (user.id || user._id || user.user_id))
}

export function personId(person) {
  return person?.id || person?._id || person?.user_id || ''
}
