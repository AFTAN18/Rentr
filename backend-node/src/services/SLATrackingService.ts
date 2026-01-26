import SLARecord, { SLAStatus } from '../models/SLARecord';
import Job, { JobStatus } from '../models/Job';
import { Op } from 'sequelize';

/**
 * SLA Tracking Service
 * Monitors SLA deadlines and updates status
 */
export class SLATrackingService {
  /**
   * Check and update SLA status for a job
   */
  async checkSLAStatus(jobId: number): Promise<SLARecord> {
    const slaRecord = await SLARecord.findOne({ where: { jobId } });

    if (!slaRecord) {
      throw new Error('SLA record not found');
    }

    const job = await Job.findByPk(jobId);
    if (!job) {
      throw new Error('Job not found');
    }

    // If job is completed, mark SLA as completed
    if (job.status === JobStatus.COMPLETED) {
      await slaRecord.update({ status: SLAStatus.COMPLETED });
      return slaRecord;
    }

    const now = new Date();
    const deadline = new Date(slaRecord.deadline);

    // Calculate time remaining
    const hoursRemaining = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
    const percentageRemaining = (hoursRemaining / 24) * 100; // Assuming max 7 days SLA

    let newStatus = slaRecord.status;

    if (now > deadline) {
      // Breached
      if (slaRecord.status !== SLAStatus.BREACHED) {
        await slaRecord.update({
          status: SLAStatus.BREACHED,
          breachedAt: now
        });
        newStatus = SLAStatus.BREACHED;
      }
    } else if (hoursRemaining <= 24 && percentageRemaining <= 20) {
      // At risk (less than 24 hours or 20% time remaining)
      if (slaRecord.status === SLAStatus.ON_TIME) {
        await slaRecord.update({ status: SLAStatus.AT_RISK });
        newStatus = SLAStatus.AT_RISK;
      }
    } else {
      // On time
      if (slaRecord.status !== SLAStatus.ON_TIME) {
        await slaRecord.update({ status: SLAStatus.ON_TIME });
        newStatus = SLAStatus.ON_TIME;
      }
    }

    return slaRecord.reload();
  }

  /**
   * Get SLA status with countdown information
   */
  async getSLAStatus(jobId: number) {
    const slaRecord = await SLARecord.findOne({
      where: { jobId },
      include: [
        { 
          association: 'Job', 
          as: 'Job',
          include: [
            { association: 'ServiceRequest', as: 'ServiceRequest' },
            { association: 'Contractor', as: 'Contractor', include: [{ association: 'User', as: 'User' }] }
          ]
        }
      ]
    });

    if (!slaRecord) {
      throw new Error('SLA record not found');
    }

    const now = new Date();
    const deadline = new Date(slaRecord.deadline);
    const isBreached = now > deadline;
    const hoursRemaining = isBreached
      ? 0
      : Math.max(0, (deadline.getTime() - now.getTime()) / (1000 * 60 * 60));

    return {
      ...slaRecord.toJSON(),
      hoursRemaining: Math.floor(hoursRemaining),
      minutesRemaining: Math.floor((hoursRemaining % 1) * 60),
      isBreached,
      isAtRisk: hoursRemaining <= 24 && !isBreached
    };
  }

  /**
   * Batch update all SLA records
   */
  async updateAllSLAs() {
    const activeSLAs = await SLARecord.findAll({
      where: {
        status: {
          [Op.in]: [SLAStatus.ON_TIME, SLAStatus.AT_RISK]
        }
      }
    });

    const updates = await Promise.all(
      activeSLAs.map(sla => this.checkSLAStatus(sla.jobId))
    );

    return updates;
  }

  /**
   * Calculate SLA compliance rate
   */
  async getSLAComplianceRate(): Promise<number> {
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
}

export default new SLATrackingService();
