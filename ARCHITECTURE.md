# Rentr Enterprise - Architecture Documentation

## System Overview

Rentr Enterprise is a full-stack service request management system built with a layered client-server architecture. The system manages the complete lifecycle of service requests, contractor assignment, SLA monitoring, billing, validation, and analytics.

## Architecture Layers

### Frontend Layer (React + TypeScript)
- **Location**: Root directory
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **API Communication**: RESTful API calls via `services/api.ts`

**Key Components**:
- Pages: Dashboard, ServiceRequests, JobTracking, Billing, Analytics, Login
- UI Components: Cards, StatusChips, Toast notifications, Skeleton loaders
- Services: API service layer for backend communication

### Backend Layer (Spring Boot)
- **Location**: `backend/` directory
- **Framework**: Spring Boot 3.2
- **Language**: Java 17
- **Build Tool**: Maven
- **Database**: PostgreSQL

**Architecture Pattern**: Layered Architecture
1. **Controller Layer**: REST API endpoints (`controller/`)
2. **Service Layer**: Business logic (`service/`)
3. **Repository Layer**: Data access (`repository/`)
4. **Model Layer**: Domain entities (`model/`)
5. **Security Layer**: JWT authentication & RBAC (`security/`)

## Module 1: Contractor & Service Workflow Management

### Components

#### ContractorAssignmentService
- **Algorithm**: Priority Queue for contractor assignment
- **Scoring Factors**:
  - Rating (0-50 points)
  - Specialty match (+20 points)
  - Completion rate (0-30 points)
  - Availability status (+10 for AVAILABLE, +5 for BUSY)

#### SLATrackingService
- **Algorithm**: Rule-based SLA validation
- **SLA Rules**:
  - CRITICAL: 4 hours
  - HIGH: 8 hours
  - MEDIUM: 24 hours
  - LOW: 48 hours
- **Features**: Automatic breach detection, deadline calculation

#### JobService
- **Algorithm**: State-based workflow transitions
- **States**: ASSIGNED → IN_PROGRESS → COMPLETED
- **Features**: Automatic contractor assignment, SLA record creation

## Module 2: Billing, Validation & Analytics

### Components

#### BillingService
- **Algorithm**: Rule-based billing validation
- **Validation Rules**:
  1. Job must be completed
  2. Amount must be positive
  3. Tax calculation validation
  4. Due date validation
  5. Overdue detection
- **Features**: Auto invoice generation, scheduled overdue updates

#### AnalyticsService
- **Algorithms**: 
  - KPI aggregation logic
  - Sorting algorithms for contractor ranking
  - Statistical calculations
- **Metrics**:
  - SLA compliance rate
  - Average job completion time
  - Contractor performance rankings
  - Revenue trends
  - Invoice summaries

## Database Schema

### Core Entities
- **Users**: Authentication and user management
- **Contractors**: Contractor profiles and status
- **ServiceRequests**: Service request details
- **Jobs**: Job lifecycle tracking
- **SLARecords**: SLA tracking and deadlines
- **Invoices**: Billing information
- **Payments**: Payment tracking
- **PerformanceMetrics**: Analytics data

### Relationships
- User → Contractor (One-to-One)
- User → ServiceRequest (One-to-Many)
- ServiceRequest → Job (One-to-One)
- Job → SLARecord (One-to-One)
- Job → Invoice (One-to-One)
- Invoice → Payment (One-to-Many)
- Contractor → PerformanceMetric (One-to-Many)

## Security Architecture

### Authentication Flow
1. User submits credentials via `/api/auth/login`
2. Backend validates credentials
3. JWT token generated and returned
4. Frontend stores token in localStorage
5. All subsequent requests include token in Authorization header

### Authorization (RBAC)
- **ADMIN**: Full system access
- **MANAGER**: Management and analytics access
- **CONTRACTOR**: Job viewing and status updates
- **TENANT**: Request creation and tracking

### Security Features
- JWT token-based authentication
- BCrypt password encryption
- CORS configuration
- Role-based endpoint protection
- Token expiration (24 hours)

## API Design

### RESTful Principles
- Resource-based URLs
- HTTP methods (GET, POST, PUT, DELETE)
- JSON request/response format
- Standard HTTP status codes

### Endpoint Structure
```
/api/auth/*          - Authentication
/api/service-requests/* - Service request management
/api/jobs/*          - Job management
/api/contractors/*   - Contractor management
/api/billing/*       - Billing operations
/api/analytics/*     - Analytics and reporting
```

## Algorithms Implemented

1. **Priority Queue Algorithm** (ContractorAssignmentService)
   - Used for optimal contractor assignment
   - Time Complexity: O(n log n) for sorting

2. **Rule-Based Validation** (SLATrackingService, BillingService)
   - Rule evaluation engine
   - Time Complexity: O(1) per rule

3. **Sorting Algorithm** (AnalyticsService)
   - Contractor ranking by performance
   - Time Complexity: O(n log n)

4. **State Machine** (JobService)
   - Workflow state transitions
   - Ensures valid state changes

## Deployment Architecture

### Development
- Frontend: Vite dev server (port 3000)
- Backend: Spring Boot embedded server (port 8080)
- Database: PostgreSQL (port 5432)

### Production (Docker)
- Multi-stage Docker build
- Docker Compose orchestration
- PostgreSQL container
- Backend container
- Environment-based configuration

## Performance Considerations

- Database indexing on frequently queried fields
- Lazy loading for relationships
- Pagination support (can be added)
- Caching opportunities (Redis can be integrated)
- Scheduled tasks for SLA monitoring

## Scalability

- Stateless API design (JWT tokens)
- Horizontal scaling capability
- Database connection pooling
- Async processing support (@Async, @Scheduled)

## Testing Strategy

- Unit tests for services
- Integration tests for APIs
- Repository tests
- Security tests

## Future Enhancements

- Real-time notifications (WebSocket)
- File upload support
- Advanced reporting
- Mobile app support
- Multi-tenancy support
