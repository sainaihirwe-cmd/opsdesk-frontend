import { useEffect, useState } from 'react'
import { BarChart3, Ticket, CheckCircle2, Clock3 } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { api, dataFrom, errorMessage } from '../services/api'
import { PageHead, StatCard, EmptyState } from '../components/Common'
import { DEMO_MODE } from '../services/demoService'

function chartFrom(summary, keys){for(const k of keys)if(summary?.[k]){const v=summary[k];if(Array.isArray(v))return v.map(x=>({name:x.name||x.status||x.priority||x.department||'Other',value:x.value??x.count??0}));return Object.entries(v).map(([name,value])=>({name,value}))}return []}
export function AnalyticsPage(){
  const [summary,setSummary]=useState(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('')
  useEffect(()=>{if(DEMO_MODE){setLoading(false);return}api.get('/api/dashboard/summary').then(r=>setSummary(dataFrom(r))).catch(e=>setError(errorMessage(e))).finally(()=>setLoading(false))},[])
  if(loading)return <div className="page-loading"><div className="spinner"/></div>
  const status=chartFrom(summary,['byStatus','ticketsByStatus','statusDistribution','status']);const priority=chartFrom(summary,['byPriority','ticketsByPriority','priorityDistribution','priority']);const department=chartFrom(summary,['byDepartment','ticketsByDepartment','departmentDistribution','department'])
  const total=status.reduce((n,x)=>n+x.value,0)||summary?.total||summary?.totalTickets||0
  const get=(keys)=>{for(const k of keys)if(summary?.[k]!==undefined)return summary[k];return 0}
  return <><PageHead title="Reports & Analytics" subtitle="Operational ticket insights from the live dashboard API."/>{DEMO_MODE&&<div className="demo-dashboard-notice">Demo mode is active. Live statistics and distributions are unavailable until the backend is connected.</div>}<div className="stats-grid"><StatCard label="Total tickets" value={DEMO_MODE?'—':total} icon={Ticket}/><StatCard label="Unresolved" value={DEMO_MODE?'—':get(['unresolved','unresolvedTickets','unresolved_tickets'])} icon={Clock3} tone="amber"/><StatCard label="Resolved" value={DEMO_MODE?'—':get(['resolved','resolvedTickets','resolved_tickets'])} icon={CheckCircle2} tone="green"/></div>{error&&<div className="error-banner">{error}</div>}
    <div className="analytics-grid"><ChartCard title="Tickets by status" data={status}/><ChartCard title="Tickets by priority" data={priority}/><ChartCard title="Tickets by department" data={department}/></div></>
}
function ChartCard({title,data}){const colors=['#2563EB','#F59E0B','#16A34A','#06B6D4','#94A3B8','#1E3A5F'];return <section className="card chart-card"><div className="card-head"><div><h2>{title}</h2></div></div>{data.length?<ResponsiveContainer width="100%" height={260}>{title.includes('department')||title.includes('priority')?<BarChart data={data} margin={{top:10,right:10,left:-20,bottom:10}}><CartesianGrid stroke="#edf2f7" vertical={false}/><XAxis dataKey="name" tick={{fontSize:12}}/><YAxis allowDecimals={false} tick={{fontSize:12}}/><Tooltip/><Bar dataKey="value" fill="#2563EB" radius={[6,6,0,0]}/></BarChart>:<PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={85} paddingAngle={3}>{data.map((_,i)=><Cell key={i} fill={colors[i%colors.length]}/>)}</Pie><Tooltip/></PieChart>}</ResponsiveContainer>:<EmptyState icon={BarChart3} title="No data available" text="The backend did not return values for this report."/>}</section>}
