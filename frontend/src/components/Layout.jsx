import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Ticket, PlusCircle, ClipboardCheck, Users, BarChart3, UserRound, LogOut, Menu, X, Search, Bell, CircleDot } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'
import { DEMO_MODE } from '../services/demoService'
import { dashboardPathForRole } from '../utils/roleRoutes'

export function Logo({ compact=false }) {
  return <div className="brand"><div className="brand-mark"><CircleDot size={20}/></div>{!compact && <span>OpsDesk</span>}</div>
}

export function initials(user) {
  const name = user?.full_name || user?.name || user?.email || 'User'
  return name.split(/[\s@]+/).slice(0,2).map(p=>p[0]).join('').toUpperCase()
}

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const [open,setOpen] = useState(false)
  const [profileOpen,setProfileOpen] = useState(false)
  const navigate = useNavigate()
  const nav = [
    {to:dashboardPathForRole(user?.role),label:'Dashboard',icon:LayoutDashboard,roles:['employee','support_staff','admin']},
    {to:'/tickets',label:'My Tickets',icon:Ticket,roles:['employee']},
    {to:'/tickets/all',label:'All Tickets',icon:ClipboardCheck,roles:['support_staff','admin']},
    {to:'/tickets/new',label:'Create Ticket',icon:PlusCircle,roles:['employee','support_staff','admin']},
    {to:'/users',label:'Users',icon:Users,roles:['support_staff','admin']},
    {to:'/reports',label:'Reports & Analytics',icon:BarChart3,roles:['support_staff','admin']}
  ]
  const doLogout=()=>{logout();navigate('/login')}
  return <div className="app-shell">
    <aside className={`sidebar ${open?'open':''}`}>
      <div className="sidebar-head"><Logo/><button className="icon-btn mobile-only" onClick={()=>setOpen(false)}><X size={20}/></button></div>
      <nav>{nav.filter(i=>i.roles.includes(user?.role)).map(item=><NavLink key={item.to} to={item.to} onClick={()=>setOpen(false)} className={({isActive})=>`nav-item ${isActive?'active':''}`}><item.icon size={19}/><span>{item.label}</span></NavLink>)}</nav>
      <div className="sidebar-footer"><NavLink to="/profile" className="nav-item" onClick={()=>setOpen(false)}><UserRound size={19}/><span>Profile</span></NavLink><button className="nav-item" onClick={doLogout}><LogOut size={19}/><span>Logout</span></button></div>
    </aside>
    {open && <button className="sidebar-overlay" onClick={()=>setOpen(false)} aria-label="Close navigation"/>}
    <main className="main">
      <header className="topbar">
        <button className="icon-btn mobile-only" onClick={()=>setOpen(true)}><Menu size={21}/></button>
        <div className="search"><Search size={18}/><input aria-label="Search tickets" placeholder="Search tickets..." onKeyDown={e=>{if(e.key==='Enter')navigate(`/tickets/all?search=${encodeURIComponent(e.currentTarget.value)}`)}}/></div>
        {DEMO_MODE&&<span className="demo-badge">Demo mode</span>}
        <div className="topbar-actions"><button className="icon-btn" title="Notifications" onClick={()=>toast.info('No notification service is connected.')}><Bell size={19}/></button>
          <button className="profile-button" onClick={()=>setProfileOpen(!profileOpen)}><div className="avatar">{initials(user)}</div><div className="profile-meta"><strong>{user?.full_name||user?.name||'User'}</strong><span>{user?.role?.replace('_',' ')}</span></div></button>
          {profileOpen&&<div className="profile-menu"><button onClick={()=>navigate('/profile')}><UserRound size={16}/> Profile</button><button onClick={doLogout}><LogOut size={16}/> Logout</button></div>}
        </div>
      </header>
      <div className="content">{children}</div>
    </main>
  </div>
}
