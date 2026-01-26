import { Response } from 'express';
import Job, { JobStatus } from '../models/Job';
import { AuthRequest } from '../middleware/auth';
import slaTrackingService from '../services/SLATrackingService';
import billingService from '../services/BillingService';

export class JobController {
  async getJobs(req: AuthRequest, res: Response) {
    try {
      const jobs = await Job.findAll({
        include: [
          { association: 'ServiceRequest', as: 'ServiceRequest' },
          { association: 'Contractor', as: 'Contractor', include: [{ association: 'User', as: 'User' }] },
          { association: 'SLARecord', as: 'SLARecord' }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json(jobs);
    } catch (error) {
      console.error('Get jobs error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getJob(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const job = await Job.findByPk(id, {
        include: [
          { association: 'ServiceRequest', as: 'ServiceRequest' },
          { association: 'Contractor', as: 'Contractor', include: [{ association: 'User', as: 'User' }] },
          { association: 'SLARecord', as: 'SLARecord' }
        ]
      });

      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      res.json(job);
    } catch (error) {
      console.error('Get job error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getSLAStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const slaStatus = await slaTrackingService.getSLAStatus(parseInt(id));
      res.json(slaStatus);
    } catch (error) {
      console.error('Get SLA status error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Internal server error' });
    }
  }

  async startJob(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const job = await Job.findByPk(id);

      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      if (job.status !== JobStatus.ASSIGNED) {
        return res.status(400).json({ error: 'Job must be in ASSIGNED status to start' });
      }

      await job.update({ status: JobStatus.IN_PROGRESS });
      res.json({ message: 'Job started successfully', job });
    } catch (error) {
      console.error('Start job error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async completeJob(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { actualHours, notes } = req.body;

      const job = await Job.findByPk(id);

      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      if (job.status === JobStatus.COMPLETED) {
        return res.status(400).json({ error: 'Job already completed' });
      }

      await job.update({
        status: JobStatus.COMPLETED,
        actualHours: actualHours || job.estimatedHours,
        notes,
        completedAt: new Date()
      });

      // Update SLA
      await slaTrackingService.checkSLAStatus(job.id);

      // Auto-generate invoice
      try {
        await billingService.generateInvoice(job.id);
      } catch (invoiceError) {
        console.error('Invoice generation error:', invoiceError);
        // Don't fail the request if invoice generation fails
      }

      res.json({ message: 'Job completed successfully', job });
    } catch (error) {
      console.error('Complete job error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

export default new JobController();
