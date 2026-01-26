import Job, { JobStatus } from '../models/Job';
import Invoice, { InvoiceStatus } from '../models/Invoice';
import Payment, { PaymentMethod, PaymentStatus } from '../models/Payment';
import { addDays } from 'date-fns';

/**
 * Rule-based Billing Validation Service
 * 
 * Implements validation rules:
 * 1. Invoice amount must match job hours * rate
 * 2. Invoice can only be generated for completed jobs
 * 3. Payment amount must match invoice amount
 * 4. Payment method validation
 */
export class BillingService {
  private readonly HOURLY_RATE = 75; // Base hourly rate

  /**
   * Generate invoice for completed job
   */
  async generateInvoice(jobId: number): Promise<Invoice> {
    const job = await Job.findByPk(jobId, {
      include: [{ association: 'ServiceRequest', as: 'ServiceRequest' }]
    });

    if (!job) {
      throw new Error('Job not found');
    }

    if (job.status !== JobStatus.COMPLETED) {
      throw new Error('Invoice can only be generated for completed jobs');
    }

    // Check if invoice already exists
    const existingInvoice = await Invoice.findOne({ where: { jobId } });
    if (existingInvoice) {
      throw new Error('Invoice already exists for this job');
    }

    // Calculate amount based on actual hours or estimated hours
    const hours = job.actualHours || job.estimatedHours;
    const amount = parseFloat(hours.toString()) * this.HOURLY_RATE;

    // Create invoice
    const invoice = await Invoice.create({
      jobId: job.id,
      amount,
      status: InvoiceStatus.PENDING,
      dueDate: addDays(new Date(), 30), // 30 days payment terms
      issuedAt: new Date(),
      validated: false
    });

    // Auto-validate invoice
    await this.validateInvoice(invoice.id);

    return invoice;
  }

  /**
   * Rule-based invoice validation
   */
  async validateInvoice(invoiceId: number): Promise<{ valid: boolean; notes: string }> {
    const invoice = await Invoice.findByPk(invoiceId, {
      include: [{ association: 'Job', include: ['ServiceRequest'] }]
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const job = invoice.get('Job') as Job;
    const validationRules: string[] = [];
    let isValid = true;

    // Rule 1: Check if job is completed
    if (job.status !== JobStatus.COMPLETED) {
      validationRules.push('Job must be completed before invoicing');
      isValid = false;
    }

    // Rule 2: Validate amount calculation
    const hours = job.actualHours || job.estimatedHours;
    const expectedAmount = parseFloat(hours.toString()) * this.HOURLY_RATE;
    const amountDifference = Math.abs(parseFloat(invoice.amount.toString()) - expectedAmount);

    if (amountDifference > 0.01) { // Allow small floating point differences
      validationRules.push(`Amount mismatch: Expected ${expectedAmount}, got ${invoice.amount}`);
      isValid = false;
    }

    // Rule 3: Check for duplicate invoices
    const { Op } = require('sequelize');
    const duplicateInvoices = await Invoice.findAll({
      where: {
        jobId: job.id,
        id: { [Op.ne]: invoice.id }
      }
    });

    if (duplicateInvoices.length > 0) {
      validationRules.push('Duplicate invoice detected for this job');
      isValid = false;
    }

    // Rule 4: Validate due date is in future
    if (invoice.dueDate <= new Date()) {
      validationRules.push('Due date must be in the future');
      isValid = false;
    }

    // Update invoice validation status
    await invoice.update({
      validated: isValid,
      validationNotes: validationRules.length > 0 ? validationRules.join('; ') : 'All validation rules passed'
    });

    return {
      valid: isValid,
      notes: validationRules.length > 0 ? validationRules.join('; ') : 'Invoice validated successfully'
    };
  }

  /**
   * Record payment for invoice
   */
  async recordPayment(
    invoiceId: number,
    amount: number,
    method: PaymentMethod,
    transactionId?: string
  ): Promise<Payment> {
    const invoice = await Invoice.findByPk(invoiceId);

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    // Rule: Payment amount must match invoice amount
    const invoiceAmount = parseFloat(invoice.amount.toString());
    if (Math.abs(amount - invoiceAmount) > 0.01) {
      throw new Error(`Payment amount (${amount}) must match invoice amount (${invoiceAmount})`);
    }

    // Rule: Invoice must be validated
    if (!invoice.validated) {
      throw new Error('Invoice must be validated before payment');
    }

    // Create payment
    const payment = await Payment.create({
      invoiceId: invoice.id,
      amount,
      method,
      status: PaymentStatus.COMPLETED,
      transactionId,
      paidAt: new Date()
    });

    // Update invoice status
    await invoice.update({
      status: InvoiceStatus.PAID,
      paidAt: new Date()
    });

    return payment;
  }

  /**
   * Get all invoices with filters
   */
  async getInvoices(filters?: { status?: InvoiceStatus; validated?: boolean }) {
    const where: any = {};
    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.validated !== undefined) {
      where.validated = filters.validated;
    }

    return Invoice.findAll({
      where,
      include: [
        { 
          association: 'Job', 
          as: 'Job',
          include: [{ association: 'ServiceRequest', as: 'ServiceRequest' }]
        }
      ],
      order: [['issuedAt', 'DESC']]
    });
  }

  /**
   * Get invoice summary statistics
   */
  async getInvoiceSummary() {
    const [totalInvoices, pendingInvoices, paidInvoices, overdueInvoices] = await Promise.all([
      Invoice.count(),
      Invoice.count({ where: { status: InvoiceStatus.PENDING } }),
      Invoice.count({ where: { status: InvoiceStatus.PAID } }),
      Invoice.count({ where: { status: InvoiceStatus.OVERDUE } })
    ]);

    const totalAmount = await Invoice.sum('amount', { where: { status: InvoiceStatus.PAID } }) || 0;
    const pendingAmount = await Invoice.sum('amount', { where: { status: InvoiceStatus.PENDING } }) || 0;

    return {
      totalInvoices,
      pendingInvoices,
      paidInvoices,
      overdueInvoices,
      totalRevenue: parseFloat(totalAmount.toString()),
      pendingRevenue: parseFloat(pendingAmount.toString())
    };
  }
}

export default new BillingService();
