import { Ticket } from 'lucide-react'

export function formatDate(value) {
  if (!value) return '—'
  const date=new Date(value)
  return Number.isNaN(date.getTime())?'—':date.toLocaleDateString(undefined,{day:'2-digit',month:'short',year:'numeric'})
}
export function ticketId(t){return t?.ticket_id||t?.ticketId||t?.id||'—'}
export function titleOf(t){return t?.title||t?.subject||'Untitled ticket'}
export function statusOf(t){return t?.status||'open'}
export function priorityOf(t){return t?.priority||'medium'}
export function StatusBadge({value}){return <span className={`badge status-${String(value).replace('_','-')}`}>{String(value).replace('_',' ')}</span>}
export function PriorityBadge({value}){return <span className={`badge priority-${value}`}>{value}</span>}
export function PageHead({title,subtitle,action}){return <div className="page-head"><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>}
export function StatCard({label,value,icon:Icon,tone='blue'}){return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div><span>{label}</span><strong>{value??0}</strong></div></div>}
export function EmptyState({icon:Icon=Ticket,title,text}){return <div className="empty-state"><Icon size={28}/><h3>{title}</h3><p>{text}</p></div>}
