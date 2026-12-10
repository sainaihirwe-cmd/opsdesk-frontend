import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../services/api'
import { Logo } from '../components/Layout'
import { DEMO_MODE, DEMO_ACCOUNTS } from '../services/demoService'

export function Login() {
  const {login,user}=useAuth();const navigate=useNavigate()
  const [form,setForm]=useState({email:'',password:''});const [show,setShow]=useState(false);const [busy,setBusy]=useState(false)
  if(user)return <Navigate to="/dashboard" replace/>
  const submit=async e=>{e.preventDefault();if(!form.email||!form.password)return toast.error('Email and password are required.');setBusy(true);try{await login(form);toast.success('Welcome back');navigate('/dashboard')}catch(e){if(e.message==='DEMO_INVALID_CREDENTIALS')toast.error('Use one of the demo accounts or copy an email and password below.');else toast.error(errorMessage(e))}finally{setBusy(false)}}
  const fillDemoAccount=(account)=>{setForm({email:account.email,password:account.password})}
  return <AuthPage title="Welcome back" subtitle="Sign in to manage support requests"><form onSubmit={submit} className="auth-form">
    <label>Email address<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="name@company.com"/></label>
    <label>Password<div className="password-field"><input type={show?'text':'password'} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Enter your password"/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div></label>
    <button className="primary-btn" disabled={busy}>{busy?'Signing in...':'Sign in'}<ChevronRight size={17}/></button></form>
    {DEMO_MODE&&<div className="demo-panel"><strong>Demo accounts</strong><p>Any demo account uses password <code>Demo123!</code></p>{DEMO_ACCOUNTS.map(account=><button type="button" key={account.role} onClick={()=>fillDemoAccount(account)}><span><strong>{account.role.replace('_',' ')}</strong><small>{account.email}</small></span><ChevronRight size={15}/></button>)}</div>}
    <p className="auth-switch">New employee? <a href="/register">Create an account</a></p></AuthPage>
}

export function Register() {
  const {register}=useAuth();const navigate=useNavigate()
  const [form,setForm]=useState({full_name:'',email:'',password:'',confirm_password:'',department:'IT'});const [busy,setBusy]=useState(false)
  const submit=async e=>{e.preventDefault();if(!form.full_name||!form.email||!form.password)return toast.error('Please complete all required fields.');if(form.password.length<8)return toast.error('Password must be at least 8 characters.');if(form.password!==form.confirm_password)return toast.error('Passwords do not match.');setBusy(true);try{await register({full_name:form.full_name,email:form.email,password:form.password,department:form.department});toast.success('Account created. You can now sign in.');navigate('/login')}catch(e){toast.error(errorMessage(e))}finally{setBusy(false)}}
  return <AuthPage title="Create your account" subtitle="Register as an employee"><form onSubmit={submit} className="auth-form">
    <label>Full name<input value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} placeholder="Full name"/></label>
    <label>Email address<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="name@company.com"/></label>
    <div className="form-grid"><label>Password<input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label><label>Confirm password<input type="password" value={form.confirm_password} onChange={e=>setForm({...form,confirm_password:e.target.value})}/></label></div>
    <label>Department<select value={form.department} onChange={e=>setForm({...form,department:e.target.value})}>{['IT','Operations','Fleet','Finance','HR','Customer Support'].map(x=><option key={x}>{x}</option>)}</select></label>
    <button className="primary-btn" disabled={busy}>{busy?'Creating account...':'Create account'}<ChevronRight size={17}/></button></form><p className="auth-switch">Already have an account? <a href="/login">Sign in</a></p></AuthPage>
}
function AuthPage({title,subtitle,children}){return <div className="auth-page"><section className="auth-brand"><Logo/><div><span className="eyebrow">IT Service Management</span><h1>Support that keeps<br/>work moving.</h1><p>Submit, track and resolve operational requests from one secure workspace.</p></div></section><section className="auth-card-wrap"><div className="auth-card"><h2>{title}</h2><p>{subtitle}</p>{children}</div></section></div>}
