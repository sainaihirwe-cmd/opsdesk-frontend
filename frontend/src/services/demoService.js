export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false'

export const DEMO_ACCOUNTS = [
  { email: 'employee@opsdesk.demo', password: 'Demo123!', role: 'employee', full_name: 'Alex Morgan', department: 'Operations' },
  { email: 'support@opsdesk.demo', password: 'Demo123!', role: 'support_staff', full_name: 'Jordan Lee', department: 'IT' },
  { email: 'admin@opsdesk.demo', password: 'Demo123!', role: 'admin', full_name: 'Taylor Smith', department: 'IT' },
]

export function getDemoUser(email) {
  return DEMO_ACCOUNTS.find((account) => account.email.toLowerCase() === email.toLowerCase()) || null
}

const initialTickets = [
  { id: '101', ticket_id: 'OP-101', title: 'Laptop cannot connect to Wi-Fi', description: 'The laptop loses its wireless connection after system startup.', department: 'IT', priority: 'high', status: 'open', created_by: { full_name: 'Alex Morgan' }, assigned_to: null, created_at: '2026-12-09T09:30:00Z', updated_at: '2026-12-09T09:30:00Z' },
  { id: '102', ticket_id: 'OP-102', title: 'Payroll report is missing entries', description: 'Two approved entries are missing from the monthly payroll report.', department: 'Finance', priority: 'critical', status: 'in_progress', created_by: { full_name: 'Sam Rivera' }, assigned_to: { full_name: 'Jordan Lee' }, created_at: '2026-12-08T14:10:00Z', updated_at: '2026-12-09T11:15:00Z' },
  { id: '103', ticket_id: 'OP-103', title: 'Warehouse printer setup', description: 'A new network printer needs to be configured for the warehouse team.', department: 'Operations', priority: 'medium', status: 'resolved', created_by: { full_name: 'Alex Morgan' }, assigned_to: { full_name: 'Taylor Smith' }, created_at: '2026-12-07T08:45:00Z', updated_at: '2026-12-08T16:20:00Z' },
  { id: '104', ticket_id: 'OP-104', title: 'Vehicle inspection booking', description: 'Please arrange an inspection for the fleet vehicle assigned to Operations.', department: 'Fleet', priority: 'low', status: 'open', created_by: { full_name: 'Alex Morgan' }, assigned_to: null, created_at: '2026-12-06T12:00:00Z', updated_at: '2026-12-06T12:00:00Z' },
  { id: '105', ticket_id: 'OP-105', title: 'New starter account access', description: 'Set up email and internal application access for a new employee.', department: 'HR', priority: 'medium', status: 'closed', created_by: { full_name: 'Morgan Chen' }, assigned_to: { full_name: 'Jordan Lee' }, created_at: '2026-12-04T10:20:00Z', updated_at: '2026-12-05T09:40:00Z' },
]

export function getDemoTickets() {
  try {
    const saved = JSON.parse(localStorage.getItem('opsdesk_demo_tickets'))
    if (Array.isArray(saved)) return saved
  } catch {}
  localStorage.setItem('opsdesk_demo_tickets', JSON.stringify(initialTickets))
  return initialTickets
}

export function saveDemoTickets(tickets) {
  localStorage.setItem('opsdesk_demo_tickets', JSON.stringify(tickets))
}

export const DEMO_USERS = [
  { id: 'u1', full_name: 'Alex Morgan', email: 'employee@opsdesk.demo', department: 'Operations', role: 'employee' },
  { id: 'u2', full_name: 'Jordan Lee', email: 'support@opsdesk.demo', department: 'IT', role: 'support_staff' },
  { id: 'u3', full_name: 'Taylor Smith', email: 'admin@opsdesk.demo', department: 'IT', role: 'admin' },
  { id: 'u4', full_name: 'Morgan Chen', email: 'morgan.chen@opsdesk.demo', department: 'HR', role: 'employee' },
]

