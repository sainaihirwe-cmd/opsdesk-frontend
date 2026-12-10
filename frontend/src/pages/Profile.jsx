import { UserRound, Building2, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PageHead } from '../components/Common'
import { initials } from '../components/Layout'

export function ProfilePage(){
  const {user}=useAuth()
  return <><PageHead title="My profile" subtitle="Your account and organization information."/><section className="card profile-card"><div className="profile-hero"><div className="avatar large">{initials(user)}</div><div><h2>{user.full_name||user.name||'User'}</h2><p>{user.email}</p></div></div><div className="profile-fields"><div><UserRound/><span>Full name</span><strong>{user.full_name||user.name||'—'}</strong></div><div><Building2/><span>Department</span><strong>{user.department||'—'}</strong></div><div><ShieldCheck/><span>Role</span><strong>{user.role?.replace('_',' ')||'—'}</strong></div><div><span>Email address</span><strong>{user.email||'—'}</strong></div></div></section></>
}
