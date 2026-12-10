import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import { Login, Register } from './pages/AuthPages'
import { TicketListPage, TicketCreatePage, TicketDetailsPage } from './pages/Tickets'
import { UsersPage } from './pages/Users'
import { AnalyticsPage } from './pages/Analytics'
import { ProfilePage } from './pages/Profile'
import { EmployeeDashboard } from './pages/EmployeeDashboard'
import { SupportDashboard } from './pages/SupportDashboard'
import { AdminDashboard } from './pages/AdminDashboard'
import { dashboardPathForRole, canAccessRole } from './utils/roleRoutes'

export function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="page-loading"><div className="spinner"/></div>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (roles && !canAccessRole(user.role, roles)) return <Navigate to="/unauthorized" replace />
  return children
}

function ProtectedLayout({ children, roles }) {
  return <ProtectedRoute roles={roles}><Layout>{children}</Layout></ProtectedRoute>
}

function NotFound() {
  return <div className="error-page"><h1>404</h1><p>This page could not be found.</p><a className="primary-btn" href="/dashboard">Back to dashboard</a></div>
}
function Unauthorized() {
  return <div className="error-page"><h1>403</h1><p>You do not have permission to access this area.</p><a className="primary-btn" href="/dashboard">Back to dashboard</a></div>
}

function RoleDashboardRedirect() {
  const { user } = useAuth()
  return <Navigate to={dashboardPathForRole(user?.role) || '/unauthorized'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/login" element={<Login/>}/>
          <Route path="/register" element={<Register/>}/>
          <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
          <Route path="/dashboard" element={<ProtectedRoute><RoleDashboardRedirect/></ProtectedRoute>}/>
          <Route path="/employee/dashboard" element={<ProtectedLayout roles={['employee']}><EmployeeDashboard/></ProtectedLayout>}/>
          <Route path="/support/dashboard" element={<ProtectedLayout roles={['support_staff']}><SupportDashboard/></ProtectedLayout>}/>
          <Route path="/admin/dashboard" element={<ProtectedLayout roles={['admin']}><AdminDashboard/></ProtectedLayout>}/>
          <Route path="/tickets" element={<ProtectedLayout roles={['employee','support_staff','admin']}><TicketListPage/></ProtectedLayout>}/>
          <Route path="/tickets/all" element={<ProtectedLayout roles={['support_staff','admin']}><TicketListPage allTickets/></ProtectedLayout>}/>
          <Route path="/tickets/new" element={<ProtectedLayout><TicketCreatePage/></ProtectedLayout>}/>
          <Route path="/tickets/:id" element={<ProtectedLayout><TicketDetailsPage/></ProtectedLayout>}/>
          <Route path="/users" element={<ProtectedLayout roles={['support_staff','admin']}><UsersPage/></ProtectedLayout>}/>
          <Route path="/reports" element={<ProtectedLayout roles={['support_staff','admin']}><AnalyticsPage/></ProtectedLayout>}/>
          <Route path="/profile" element={<ProtectedLayout><ProfilePage/></ProtectedLayout>}/>
          <Route path="/unauthorized" element={<Unauthorized/>}/>
          <Route path="*" element={<NotFound/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
