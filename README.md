# Rentr Enterprise - Service Request Management System

A secure, scalable, enterprise-grade full-stack application that manages the complete lifecycle of service requests, contractor assignment, SLA monitoring, billing, validation, and analytics.

## 🏗️ Architecture

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT-based with RBAC
- **Architecture**: Layered client-server architecture

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Java 17+
- Maven 3.9+
- PostgreSQL 15+ (or use Docker)

### Backend Setup (Node.js)

1. Navigate to backend-node directory:
```bash
cd backend-node
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Create PostgreSQL database:
```sql
CREATE DATABASE rentr_db;
```

5. Run database seed (optional):
```bash
npm run seed
```

6. Start development server:
```bash
npm run dev
```

The backend will start on `http://localhost:8080`

See `backend-node/README.md` for detailed backend documentation.

### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file:
```
VITE_API_URL=http://localhost:8080/api
```

3. Start development server:
```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

## 🔐 Default Credentials

- **Admin**: `admin@rentr.com` / `admin123`
- **Manager**: `manager@rentr.com` / `manager123`
- **Tenant**: `tenant@rentr.com` / `tenant123`
- **Contractor**: `contractor1@rentr.com` / `contractor123`

## 📋 Features

### Module 1: Contractor & Service Workflow Management
- ✅ Priority-based contractor assignment (Priority Queue algorithm)
- ✅ Rule-based SLA tracking and validation
- ✅ State-based workflow transitions
- ✅ Job lifecycle management

### Module 2: Billing, Validation & Analytics
- ✅ Auto invoice generation on job completion
- ✅ Rule-based billing validation
- ✅ Payment tracking
- ✅ Performance analytics with contractor rankings
- ✅ SLA compliance metrics
- ✅ Revenue trends

## 🧪 Testing

Backend tests (when implemented):
```bash
cd backend-node
npm test
```

## 📦 Deployment

### Docker Deployment

Backend Docker setup (when configured):
```bash
cd backend-node
docker-compose up -d
```

### Environment Variables

Backend:
- `DB_USERNAME`: PostgreSQL username
- `DB_PASSWORD`: PostgreSQL password
- `DB_URL`: PostgreSQL connection URL
- `JWT_SECRET`: JWT signing secret

Frontend:
- `VITE_API_URL`: Backend API URL

## 🎨 UI/UX

- Premium enterprise SaaS design
- Color scheme: Deep blue, charcoal, slate gray, teal, emerald green, soft orange
- Responsive design (desktop-first)
- Skeleton loaders
- Toast notifications
- Smooth animations and transitions

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Service Requests
- `GET /api/service-requests` - Get all requests
- `POST /api/service-requests` - Create request
- `POST /api/service-requests/{id}/assign` - Assign contractor

### Jobs
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs/{id}/start` - Start job
- `POST /api/jobs/{id}/complete` - Complete job
- `GET /api/jobs/{id}/sla` - Get SLA status

### Contractors
- `GET /api/contractors` - Get all contractors
- `GET /api/contractors/top` - Get top contractors

### Billing
- `GET /api/billing/invoices` - Get all invoices
- `POST /api/billing/invoices/generate/{jobId}` - Generate invoice
- `POST /api/billing/payments` - Record payment

### Analytics
- `GET /api/analytics` - Get comprehensive analytics
- `GET /api/analytics/sla-compliance` - Get SLA compliance rate
- `GET /api/analytics/contractor-rankings` - Get contractor rankings

## 🔒 Security

- JWT-based authentication
- Role-Based Access Control (RBAC)
- Secure API endpoints
- Password encryption (BCrypt)
- CORS configuration

## 📝 License

Copyright © 2024 Rentr Enterprise Systems
