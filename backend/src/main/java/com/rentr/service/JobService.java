package com.rentr.service;

import com.rentr.dto.JobDTO;
import com.rentr.model.*;
import com.rentr.repository.JobRepository;
import com.rentr.repository.ServiceRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Module 1: Job Lifecycle Management Service
 * Implements state-based workflow transitions
 */
@Service
public class JobService {
    
    @Autowired
    private JobRepository jobRepository;
    
    @Autowired
    private ServiceRequestRepository serviceRequestRepository;
    
    @Autowired
    private ContractorAssignmentService contractorAssignmentService;
    
    @Autowired
    private SLATrackingService slaTrackingService;
    
    /**
     * State-based workflow: Create job from service request
     */
    @Transactional
    public Job createJobFromRequest(Long serviceRequestId) {
        ServiceRequest request = serviceRequestRepository.findById(serviceRequestId)
            .orElseThrow(() -> new RuntimeException("Service request not found"));
        
        if (request.getStatus() != RequestStatus.PENDING) {
            throw new IllegalStateException("Request is not in PENDING state");
        }
        
        // Assign contractor using priority queue algorithm
        Contractor contractor = contractorAssignmentService.assignContractorToRequest(request);
        
        // Create job
        Job job = new Job();
        job.setServiceRequest(request);
        job.setContractor(contractor);
        job.setStatus(JobStatus.ASSIGNED);
        job.setAssignedAt(LocalDateTime.now());
        
        // Update request status
        request.setStatus(RequestStatus.ASSIGNED);
        serviceRequestRepository.save(request);
        
        // Create SLA record
        slaTrackingService.createSLARecord(job, request.getPriority());
        
        // Update contractor status
        contractor.setStatus(ContractorStatus.BUSY);
        
        return jobRepository.save(job);
    }
    
    /**
     * State-based workflow: Start job (transition ASSIGNED -> IN_PROGRESS)
     */
    @Transactional
    public Job startJob(Long jobId) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new RuntimeException("Job not found"));
        
        if (job.getStatus() != JobStatus.ASSIGNED) {
            throw new IllegalStateException("Job must be in ASSIGNED state to start");
        }
        
        job.setStatus(JobStatus.IN_PROGRESS);
        job.setStartedAt(LocalDateTime.now());
        job.getServiceRequest().setStatus(RequestStatus.IN_PROGRESS);
        serviceRequestRepository.save(job.getServiceRequest());
        
        return jobRepository.save(job);
    }
    
    /**
     * State-based workflow: Complete job (transition IN_PROGRESS -> COMPLETED)
     */
    @Transactional
    public Job completeJob(Long jobId, Integer actualHours, String notes) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new RuntimeException("Job not found"));
        
        if (job.getStatus() != JobStatus.IN_PROGRESS) {
            throw new IllegalStateException("Job must be in IN_PROGRESS state to complete");
        }
        
        job.setStatus(JobStatus.COMPLETED);
        job.setCompletedAt(LocalDateTime.now());
        job.setActualHours(actualHours);
        job.setNotes(notes);
        
        // Update request status
        job.getServiceRequest().setStatus(RequestStatus.COMPLETED);
        serviceRequestRepository.save(job.getServiceRequest());
        
        // Update contractor
        Contractor contractor = job.getContractor();
        contractor.setStatus(ContractorStatus.AVAILABLE);
        contractor.setCompletedJobs(
            (contractor.getCompletedJobs() != null ? contractor.getCompletedJobs() : 0) + 1
        );
        
        // Mark SLA as completed
        slaTrackingService.markSLACompleted(jobId);
        
        return jobRepository.save(job);
    }
    
    public List<JobDTO> getAllJobs() {
        return jobRepository.findAll().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public List<JobDTO> getJobsByContractor(Long contractorId) {
        Contractor contractor = new Contractor();
        contractor.setId(contractorId);
        return jobRepository.findByContractor(contractor).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public JobDTO getJobById(Long jobId) {
        return jobRepository.findById(jobId)
            .map(this::convertToDTO)
            .orElseThrow(() -> new RuntimeException("Job not found"));
    }
    
    private JobDTO convertToDTO(Job job) {
        JobDTO dto = new JobDTO();
        dto.setId(job.getId());
        dto.setServiceRequestId(job.getServiceRequest().getId());
        dto.setServiceRequestTitle(job.getServiceRequest().getTitle());
        dto.setContractorId(job.getContractor().getId());
        dto.setContractorName(job.getContractor().getUser().getName());
        dto.setStatus(job.getStatus());
        dto.setAssignedAt(job.getAssignedAt());
        dto.setStartedAt(job.getStartedAt());
        dto.setCompletedAt(job.getCompletedAt());
        dto.setEstimatedHours(job.getEstimatedHours());
        dto.setActualHours(job.getActualHours());
        dto.setNotes(job.getNotes());
        
        // Get SLA deadline if exists
        slaTrackingService.validateSLA(job.getId()).forEach((key, value) -> {
            if ("deadline".equals(key)) {
                dto.setSlaDeadline((LocalDateTime) value);
            }
        });
        
        return dto;
    }
}
