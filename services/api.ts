const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

class ApiService {
  private getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = this.getAuthToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('authToken');
          window.location.href = '/';
          throw new Error('Unauthorized');
        }
        const error = await response.text();
        throw new Error(error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { data };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<{
      token: string;
      email: string;
      name: string;
      role: string;
      userId: number;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // Service Requests
  async getServiceRequests() {
    return this.request<any[]>('/service-requests');
  }

  async getServiceRequest(id: number) {
    return this.request<any>(`/service-requests/${id}`);
  }

  async createServiceRequest(request: {
    title: string;
    description: string;
    location: string;
    priority: string;
  }) {
    return this.request<any>('/service-requests', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async assignContractor(requestId: number) {
    return this.request<any>(`/service-requests/${requestId}/assign`, {
      method: 'POST',
    });
  }

  // Jobs
  async getJobs() {
    return this.request<any[]>('/jobs');
  }

  async getJob(id: number) {
    return this.request<any>(`/jobs/${id}`);
  }

  async getSLAStatus(jobId: number) {
    return this.request<any>(`/jobs/${jobId}/sla`);
  }

  async startJob(jobId: number) {
    return this.request<any>(`/jobs/${jobId}/start`, {
      method: 'POST',
    });
  }

  async completeJob(jobId: number, actualHours?: number, notes?: string) {
    return this.request<any>(`/jobs/${jobId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ actualHours, notes }),
    });
  }

  // Contractors
  async getContractors() {
    return this.request<any[]>('/contractors');
  }

  async getTopContractors(limit: number = 10) {
    return this.request<any[]>(`/contractors/top?limit=${limit}`);
  }

  async getContractor(id: number) {
    return this.request<any>(`/contractors/${id}`);
  }

  // Billing
  async getInvoices() {
    return this.request<any[]>('/billing/invoices');
  }

  async getInvoice(id: number) {
    return this.request<any>(`/billing/invoices/${id}`);
  }

  async generateInvoice(jobId: number) {
    return this.request<any>(`/billing/invoices/generate/${jobId}`, {
      method: 'POST',
    });
  }

  async validateInvoice(invoiceId: number) {
    return this.request<any>(`/billing/invoices/${invoiceId}/validate`, {
      method: 'POST',
    });
  }

  async recordPayment(payment: {
    invoiceId: number;
    amount: number;
    method: string;
    transactionId?: string;
  }) {
    return this.request<any>('/billing/payments', {
      method: 'POST',
      body: JSON.stringify(payment),
    });
  }

  // Analytics
  async getAnalytics() {
    return this.request<any>('/analytics');
  }

  async getSLACompliance() {
    return this.request<number>('/analytics/sla-compliance');
  }

  async getAverageCompletionTime() {
    return this.request<number>('/analytics/average-completion-time');
  }

  async getContractorRankings() {
    return this.request<any[]>('/analytics/contractor-rankings');
  }

  async getRevenueTrends() {
    return this.request<any>('/analytics/revenue-trends');
  }

  async getInvoiceSummary() {
    return this.request<any>('/analytics/invoice-summary');
  }
}

export const apiService = new ApiService();
