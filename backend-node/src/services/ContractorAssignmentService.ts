import Contractor, { ContractorStatus } from '../models/Contractor';
import ServiceRequest, { Priority } from '../models/ServiceRequest';
import Job, { JobStatus } from '../models/Job';
import SLARecord, { SLAStatus } from '../models/SLARecord';
import { addHours } from 'date-fns';

/**
 * Priority Queue-based Contractor Assignment Algorithm
 * 
 * Assigns contractors based on:
 * 1. Priority of request (CRITICAL > HIGH > MEDIUM > LOW)
 * 2. Contractor availability
 * 3. Contractor rating
 * 4. Contractor specialty match
 * 5. Current workload
 */
interface ContractorScore {
  contractor: Contractor;
  score: number;
}

export class ContractorAssignmentService {
  /**
   * Priority-based assignment using a scoring algorithm
   */
  async assignContractor(serviceRequestId: number): Promise<{ contractorId: number; jobId: number; slaDeadline: Date }> {
    const serviceRequest = await ServiceRequest.findByPk(serviceRequestId);
    
    if (!serviceRequest) {
      throw new Error('Service request not found');
    }

    if (serviceRequest.status !== 'PENDING') {
      throw new Error('Service request already assigned or processed');
    }

    // Get available contractors
    const availableContractors = await Contractor.findAll({
      where: {
        status: ContractorStatus.AVAILABLE
      },
      include: [{ association: 'User', as: 'User' }]
    });

    if (availableContractors.length === 0) {
      throw new Error('No available contractors');
    }

    // Calculate scores for each contractor (Priority Queue logic)
    const contractorScores: ContractorScore[] = await Promise.all(
      availableContractors.map(async (contractor) => {
        const score = await this.calculateContractorScore(contractor, serviceRequest);
        return { contractor, score };
      })
    );

    // Sort by score (highest first) - Sorting Algorithm
    contractorScores.sort((a, b) => b.score - a.score);

    // Select top contractor
    const selectedContractor = contractorScores[0].contractor;

    // Calculate SLA deadline based on priority
    const slaDeadline = this.calculateSLADeadline(serviceRequest.priority);

    // Create job
    const job = await Job.create({
      serviceRequestId: serviceRequest.id,
      contractorId: selectedContractor.id,
      status: JobStatus.ASSIGNED,
      estimatedHours: this.estimateHours(serviceRequest.priority)
    });

    // Create SLA record
    await SLARecord.create({
      jobId: job.id,
      priority: serviceRequest.priority,
      deadline: slaDeadline,
      status: SLAStatus.ON_TIME
    });

    // Update service request status
    await serviceRequest.update({ status: 'ASSIGNED' });

    // Update contractor status if needed
    const activeJobs = await Job.count({
      where: {
        contractorId: selectedContractor.id,
        status: [JobStatus.ASSIGNED, JobStatus.IN_PROGRESS]
      }
    });

    if (activeJobs >= 3) {
      await selectedContractor.update({ status: ContractorStatus.BUSY });
    }

    return {
      contractorId: selectedContractor.id,
      jobId: job.id,
      slaDeadline
    };
  }

  /**
   * Calculate contractor score based on multiple factors
   */
  private async calculateContractorScore(
    contractor: Contractor,
    serviceRequest: ServiceRequest
  ): Promise<number> {
    let score = 0;

    // Base score from rating (0-5 scale, weighted 30%)
    score += contractor.rating * 6;

    // Specialty match (if contractor specialty matches request description)
    const descriptionLower = serviceRequest.description.toLowerCase();
    const specialtyLower = contractor.specialty.toLowerCase();
    if (descriptionLower.includes(specialtyLower) || specialtyLower.includes(descriptionLower.split(' ')[0])) {
      score += 50; // Bonus for specialty match
    }

    // Completed jobs count (experience factor, weighted 20%)
    score += Math.min(contractor.completedJobs * 0.5, 20);

    // Priority boost (higher priority requests get better contractors)
    const priorityMultiplier = {
      CRITICAL: 1.5,
      HIGH: 1.3,
      MEDIUM: 1.0,
      LOW: 0.8
    };
    score *= priorityMultiplier[serviceRequest.priority] || 1.0;

    // Current workload penalty
    const activeJobs = await Job.count({
      where: {
        contractorId: contractor.id,
        status: [JobStatus.ASSIGNED, JobStatus.IN_PROGRESS]
      }
    });
    score -= activeJobs * 5; // Penalty for each active job

    return score;
  }

  /**
   * Calculate SLA deadline based on priority
   */
  private calculateSLADeadline(priority: Priority): Date {
    const now = new Date();
    const hoursByPriority = {
      CRITICAL: 4,   // 4 hours
      HIGH: 24,      // 24 hours
      MEDIUM: 72,    // 3 days
      LOW: 168       // 7 days
    };

    return addHours(now, hoursByPriority[priority] || 72);
  }

  /**
   * Estimate hours based on priority
   */
  private estimateHours(priority: Priority): number {
    const hoursByPriority = {
      CRITICAL: 2,
      HIGH: 4,
      MEDIUM: 8,
      LOW: 16
    };

    return hoursByPriority[priority] || 8;
  }
}

export default new ContractorAssignmentService();
