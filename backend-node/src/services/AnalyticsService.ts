import { Op } from 'sequelize';
import Job, { JobStatus } from '../models/Job';
import SLARecord, { SLAStatus } from '../models/SLARecord';
import Invoice, { InvoiceStatus } from '../models/Invoice';
import Payment from '../models/Payment';
import Contractor from '../models/Contractor';
import PerformanceMetric from '../models/PerformanceMetric';
import { subDays, startOfDay, endOfDay } from 'date-fns';

/**
 * Analytics Service with KPI Aggregation
 * 
 * Implements:
 * 1. KPI aggregation logic
 * 2. Contractor performance ranking (sorting algorithm)
 * 3. Revenue trend analysis
 * 4. SLA compliance metrics
 */
export class AnalyticsService {
  /**
   * Get comprehensive analytics dashboard data
   */
  async getAnalytics() {
    const [
      slaCompliance,
      avgCompletionTime,
      contractorRankings,
      revenueTrends,
      invoiceSummary
    ] = await Promise.all([
      this.getSLACompliance(),
      this.getAverageCompletionTime(),
      this.getContractorRankings(),
      this.getRevenueTrends(),
      this.getInvoiceSummary()
    ]);

    return {
      slaCompliance,
      avgCompletionTime,
      contractorRankings,
      revenueTrends,
      invoiceSummary,
      timestamp: new Date()
    };
  }

  /**
   * Calculate SLA compliance rate
   */
  async getSLACompliance(): Promise<number> {
    const completedJobs = await Job.findAll({
      where: { status: JobStatus.COMPLETED },
      include: [{ association: 'SLARecord', as: 'SLARecord', required: true }]
    });

    if (completedJobs.length === 0) return 100;

    const compliant = completedJobs.filter(job => {
      const sla = (job as any).SLARecord;
      return sla && (sla.status === SLAStatus.COMPLETED || sla.status === SLAStatus.ON_TIME);
    });

    return Math.round((compliant.length / completedJobs.length) * 100);
  }

  /**
   * Calculate average job completion time
   */
  async getAverageCompletionTime(): Promise<number> {
    const completedJobs = await Job.findAll({
      where: {
        status: JobStatus.COMPLETED,
        completedAt: { [Op.ne]: null }
      }
    });

    if (completedJobs.length === 0) return 0;

    let totalHours = 0;
    for (const job of completedJobs) {
      const createdAt = new Date(job.createdAt);
      const completedAt = new Date(job.completedAt!);
      const hours = (completedAt.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
      totalHours += hours;
    }

    return Math.round((totalHours / completedJobs.length) * 10) / 10;
  }

  /**
   * Get contractor performance rankings using sorting algorithm
   * Uses multi-criteria sorting: rating, completion rate, on-time rate
   */
  async getContractorRankings(limit: number = 10): Promise<any[]> {
    const contractors = await Contractor.findAll({
      include: [
        {
          association: 'Jobs',
          as: 'Jobs',
          where: { status: JobStatus.COMPLETED },
          required: false
        },
        {
          association: 'PerformanceMetrics',
          as: 'PerformanceMetrics',
          required: false
        },
        {
          association: 'User',
          as: 'User',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    // Calculate performance scores for each contractor
    const contractorScores = await Promise.all(
      contractors.map(async (contractor) => {
        const jobs = (contractor as any).Jobs || [];
        const metrics = (contractor as any).PerformanceMetrics || [];
        const user = (contractor as any).User;

        const completedJobs = jobs.length;
        const totalJobs = await Job.count({ where: { contractorId: contractor.id } });

        // Calculate on-time completion rate
        const onTimeCompletions = metrics.filter(m => m.onTimeCompletion).length;
        const onTimeRate = metrics.length > 0 ? (onTimeCompletions / metrics.length) * 100 : 100;

        // Calculate average quality score
        const avgQualityScore = metrics.length > 0
          ? metrics.reduce((sum, m) => sum + parseFloat(m.qualityScore.toString()), 0) / metrics.length
          : contractor.rating;

        // Composite score calculation
        const completionRate = totalJobs > 0 ? (completedJobs / totalJobs) * 100 : 0;
        const performanceScore = (
          contractor.rating * 0.3 +           // 30% weight on rating
          (avgQualityScore / 5) * 100 * 0.3 + // 30% weight on quality
          onTimeRate * 0.2 +                  // 20% weight on on-time rate
          Math.min(completionRate, 100) * 0.2  // 20% weight on completion rate
        );

        return {
          contractorId: contractor.id,
          name: user?.name || 'Unknown',
          specialty: contractor.specialty,
          rating: contractor.rating,
          completedJobs,
          onTimeRate: Math.round(onTimeRate),
          avgQualityScore: Math.round(avgQualityScore * 10) / 10,
          performanceScore: Math.round(performanceScore * 10) / 10
        };
      })
    );

    // Sort by performance score (descending) - Sorting Algorithm
    contractorScores.sort((a, b) => b.performanceScore - a.performanceScore);

    return contractorScores.slice(0, limit);
  }

  /**
   * Get revenue trends over time
   */
  async getRevenueTrends(days: number = 30) {
    const startDate = startOfDay(subDays(new Date(), days));
    const endDate = endOfDay(new Date());

    const payments = await Payment.findAll({
      where: {
        status: 'COMPLETED',
        paidAt: {
          [Op.between]: [startDate, endDate]
        }
      },
      order: [['paidAt', 'ASC']]
    });

    // Aggregate by day
    const dailyRevenue: { [key: string]: number } = {};
    
    payments.forEach(payment => {
      const date = new Date(payment.paidAt!).toISOString().split('T')[0];
      const amount = parseFloat(payment.amount.toString());
      dailyRevenue[date] = (dailyRevenue[date] || 0) + amount;
    });

    // Convert to array format
    const trends = Object.entries(dailyRevenue).map(([date, revenue]) => ({
      date,
      revenue: Math.round(revenue * 100) / 100
    }));

    // Sort by date
    trends.sort((a, b) => a.date.localeCompare(b.date));

    const totalRevenue = payments.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);
    const avgDailyRevenue = trends.length > 0 ? totalRevenue / trends.length : 0;

    return {
      trends,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      avgDailyRevenue: Math.round(avgDailyRevenue * 100) / 100,
      period: { startDate, endDate }
    };
  }

  /**
   * Get invoice summary statistics
   */
  async getInvoiceSummary() {
    const [total, pending, paid, overdue] = await Promise.all([
      Invoice.count(),
      Invoice.count({ where: { status: InvoiceStatus.PENDING } }),
      Invoice.count({ where: { status: InvoiceStatus.PAID } }),
      Invoice.count({ where: { status: InvoiceStatus.OVERDUE } })
    ]);

    const [totalAmount, pendingAmount, paidAmount] = await Promise.all([
      Invoice.sum('amount') || 0,
      Invoice.sum('amount', { where: { status: InvoiceStatus.PENDING } }) || 0,
      Invoice.sum('amount', { where: { status: InvoiceStatus.PAID } }) || 0
    ]);

    return {
      total,
      pending,
      paid,
      overdue,
      totalAmount: Math.round(parseFloat(totalAmount.toString()) * 100) / 100,
      pendingAmount: Math.round(parseFloat(pendingAmount.toString()) * 100) / 100,
      paidAmount: Math.round(parseFloat(paidAmount.toString()) * 100) / 100
    };
  }
}

export default new AnalyticsService();
