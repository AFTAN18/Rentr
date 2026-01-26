import { Response } from 'express';
import ServiceRequest, { RequestStatus, Priority } from '../models/ServiceRequest';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import contractorAssignmentService from '../services/ContractorAssignmentService';

export class ServiceRequestController {
  async getServiceRequests(req: AuthRequest, res: Response) {
    try {
      const requests = await ServiceRequest.findAll({
        include: [
          { association: 'requester', as: 'requester', attributes: ['id', 'name', 'email'] },
          { 
            association: 'Job', 
            as: 'Job',
            include: [
              { association: 'Contractor', as: 'Contractor', include: [{ association: 'User', as: 'User' }] },
              { association: 'SLARecord', as: 'SLARecord' }
            ]
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json(requests);
    } catch (error) {
      console.error('Get service requests error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getServiceRequest(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const request = await ServiceRequest.findByPk(id, {
        include: [
          { association: 'requester', as: 'requester', attributes: ['id', 'name', 'email'] },
          { 
            association: 'Job', 
            as: 'Job',
            include: [
              { association: 'Contractor', as: 'Contractor', include: [{ association: 'User', as: 'User' }] },
              { association: 'SLARecord', as: 'SLARecord' }
            ]
          }
        ]
      });

      if (!request) {
        return res.status(404).json({ error: 'Service request not found' });
      }

      res.json(request);
    } catch (error) {
      console.error('Get service request error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async createServiceRequest(req: AuthRequest, res: Response) {
    try {
      const { title, description, location, priority } = req.body;

      if (!title || !description || !location) {
        return res.status(400).json({ error: 'Title, description, and location are required' });
      }

      const requesterId = req.userId || 1; // Fallback for testing
      const requestPriority = priority || Priority.MEDIUM;

      const serviceRequest = await ServiceRequest.create({
        requesterId,
        title,
        description,
        location,
        priority: requestPriority,
        status: RequestStatus.PENDING
      });

      res.status(201).json(serviceRequest);
    } catch (error) {
      console.error('Create service request error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async assignContractor(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const result = await contractorAssignmentService.assignContractor(parseInt(id));

      res.json({
        message: 'Contractor assigned successfully',
        ...result
      });
    } catch (error) {
      console.error('Assign contractor error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Internal server error' });
    }
  }
}

export default new ServiceRequestController();
