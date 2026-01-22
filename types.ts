export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  CONTRACTOR = 'CONTRACTOR',
  TENANT = 'TENANT'
}

export enum RequestStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Contractor {
  id: string;
  name: string;
  specialty: string;
  rating: number; // 0-5
  status: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
  completedJobs: number;
}

export interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  requesterName: string;
  location: string;
  status: RequestStatus;
  priority: Priority;
  createdAt: string; // ISO Date
  slaDeadline: string; // ISO Date
  assignedContractorId?: string;
}

export interface Invoice {
  id: string;
  requestId: string;
  amount: number;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
  dateIssued: string;
}

export interface Metric {
  label: string;
  value: string | number;
  trend?: number; // percentage change
  trendUp?: boolean; // true if up is good
}