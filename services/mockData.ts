import { Contractor, Invoice, Priority, RequestStatus, ServiceRequest, UserRole } from '../types';

export const MOCK_CONTRACTORS: Contractor[] = [
  { id: 'c1', name: 'BuildRight Solutions', specialty: 'General Construction', rating: 4.8, status: 'AVAILABLE', completedJobs: 124 },
  { id: 'c2', name: 'Spark Electric', specialty: 'Electrical', rating: 4.9, status: 'BUSY', completedJobs: 89 },
  { id: 'c3', name: 'Flow Plumbing Co.', specialty: 'Plumbing', rating: 4.5, status: 'AVAILABLE', completedJobs: 210 },
  { id: 'c4', name: 'SecureGuard Systems', specialty: 'Security', rating: 4.2, status: 'OFFLINE', completedJobs: 56 },
  { id: 'c5', name: 'CoolAir HVAC', specialty: 'HVAC', rating: 4.7, status: 'AVAILABLE', completedJobs: 145 },
];

export const MOCK_REQUESTS: ServiceRequest[] = [
  {
    id: 'req-101',
    title: 'Main Lobby AC Malfunction',
    description: 'The air conditioning unit in the main lobby is making a loud noise and not cooling.',
    requesterName: 'Sarah Jenkins',
    location: 'Building A, Lobby',
    status: RequestStatus.IN_PROGRESS,
    priority: Priority.HIGH,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    slaDeadline: new Date(Date.now() + 1000 * 60 * 60 * 4).toISOString(), // 4 hours left
    assignedContractorId: 'c5'
  },
  {
    id: 'req-102',
    title: 'Leaking Pipe in Restroom',
    description: '2nd floor men\'s restroom has a significant leak under the sink.',
    requesterName: 'Mike Ross',
    location: 'Building B, 2nd Floor',
    status: RequestStatus.PENDING,
    priority: Priority.CRITICAL,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
    slaDeadline: new Date(Date.now() + 1000 * 60 * 90).toISOString(), // 1.5 hours left
  },
  {
    id: 'req-103',
    title: 'Parking Lot Lights Out',
    description: 'Row D streetlights are flickering or completely out.',
    requesterName: 'Security Desk',
    location: 'Parking Lot North',
    status: RequestStatus.ASSIGNED,
    priority: Priority.MEDIUM,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    slaDeadline: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(), // 1 day left
    assignedContractorId: 'c2'
  },
  {
    id: 'req-104',
    title: 'Routine Fire Alarm Test',
    description: 'Quarterly compliance check for fire alarm systems.',
    requesterName: 'Compliance Officer',
    location: 'All Buildings',
    status: RequestStatus.COMPLETED,
    priority: Priority.LOW,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days ago
    slaDeadline: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // passed
    assignedContractorId: 'c4'
  }
];

export const MOCK_INVOICES: Invoice[] = [
  { id: 'inv-001', requestId: 'req-104', amount: 450.00, status: 'PAID', dateIssued: '2023-10-15' },
  { id: 'inv-002', requestId: 'req-099', amount: 1250.00, status: 'PENDING', dateIssued: '2023-10-20' },
  { id: 'inv-003', requestId: 'req-098', amount: 3200.00, status: 'OVERDUE', dateIssued: '2023-10-01' },
];

export const MOCK_ANALYTICS_DATA = [
  { name: 'Mon', requests: 12, completed: 8 },
  { name: 'Tue', requests: 19, completed: 15 },
  { name: 'Wed', requests: 15, completed: 12 },
  { name: 'Thu', requests: 22, completed: 18 },
  { name: 'Fri', requests: 28, completed: 25 },
  { name: 'Sat', requests: 8, completed: 6 },
  { name: 'Sun', requests: 5, completed: 4 },
];

export const CONTRACTOR_PERFORMANCE = [
  { name: 'BuildRight', score: 88, fill: '#0d9488' },
  { name: 'Spark Elec', score: 92, fill: '#10b981' },
  { name: 'Flow Plumbing', score: 78, fill: '#f97316' },
  { name: 'CoolAir', score: 95, fill: '#0f766e' },
];