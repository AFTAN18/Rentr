package com.rentr.service;

import com.rentr.model.*;
import com.rentr.repository.JobRepository;
import com.rentr.repository.SLARecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Module 1: SLA Tracking and Validation Service
 * Implements rule-based SLA validation
 */
@Service
public class SLATrackingService {
    
    @Autowired
    private SLARecordRepository slaRecordRepository;
    
    @Autowired
    private JobRepository jobRepository;
    
    /**
     * Rule-based SLA deadline calculation
     * Rules:
     * - CRITICAL: 4 hours
     * - HIGH: 8 hours
     * - MEDIUM: 24 hours
     * - LOW: 48 hours
     */
    public LocalDateTime calculateSLADeadline(Priority priority, LocalDateTime startTime) {
        int hours;
        switch (priority) {
            case CRITICAL:
                hours = 4;
                break;
            case HIGH:
                hours = 8;
                break;
            case MEDIUM:
                hours = 24;
                break;
            case LOW:
                hours = 48;
                break;
            default:
                hours = 24;
        }
        return startTime.plusHours(hours);
    }
    
    /**
     * Create SLA record for a job
     */
    @Transactional
    public SLARecord createSLARecord(Job job, Priority priority) {
        SLARecord slaRecord = new SLARecord();
        slaRecord.setJob(job);
        slaRecord.setDeadline(calculateSLADeadline(priority, job.getAssignedAt()));
        slaRecord.setStatus(SLAStatus.ACTIVE);
        slaRecord.setTargetHours(getTargetHoursForPriority(priority));
        
        return slaRecordRepository.save(slaRecord);
    }
    
    private Integer getTargetHoursForPriority(Priority priority) {
        switch (priority) {
            case CRITICAL: return 4;
            case HIGH: return 8;
            case MEDIUM: return 24;
            case LOW: return 48;
            default: return 24;
        }
    }
    
    /**
     * Rule-based SLA validation
     * Validates if SLA is breached or will be breached soon
     */
    public Map<String, Object> validateSLA(Long jobId) {
        SLARecord slaRecord = slaRecordRepository.findByJobId(jobId)
            .orElseThrow(() -> new RuntimeException("SLA record not found for job: " + jobId));
        
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> validation = new HashMap<>();
        
        if (slaRecord.getStatus() == SLAStatus.COMPLETED) {
            validation.put("status", "COMPLETED");
            validation.put("breached", false);
            return validation;
        }
        
        boolean isBreached = now.isAfter(slaRecord.getDeadline());
        long hoursRemaining = java.time.Duration.between(now, slaRecord.getDeadline()).toHours();
        
        if (isBreached && slaRecord.getStatus() == SLAStatus.ACTIVE) {
            slaRecord.setStatus(SLAStatus.BREACHED);
            slaRecord.setBreachedAt(now);
            slaRecordRepository.save(slaRecord);
        }
        
        validation.put("status", slaRecord.getStatus().name());
        validation.put("breached", isBreached);
        validation.put("deadline", slaRecord.getDeadline());
        validation.put("hoursRemaining", hoursRemaining);
        validation.put("isUrgent", hoursRemaining > 0 && hoursRemaining <= 2);
        
        return validation;
    }
    
    /**
     * Scheduled task to check and update breached SLAs
     */
    @Scheduled(fixedRate = 300000) // Every 5 minutes
    @Transactional
    public void checkBreachedSLAs() {
        List<SLARecord> breachedSLAs = slaRecordRepository.findBreachedSLAs(LocalDateTime.now());
        
        for (SLARecord sla : breachedSLAs) {
            if (sla.getStatus() == SLAStatus.ACTIVE) {
                sla.setStatus(SLAStatus.BREACHED);
                sla.setBreachedAt(LocalDateTime.now());
                slaRecordRepository.save(sla);
            }
        }
    }
    
    /**
     * Mark SLA as completed when job is completed
     */
    @Transactional
    public void markSLACompleted(Long jobId) {
        SLARecord slaRecord = slaRecordRepository.findByJobId(jobId)
            .orElseThrow(() -> new RuntimeException("SLA record not found"));
        
        slaRecord.setStatus(SLAStatus.COMPLETED);
        slaRecord.setCompletedAt(LocalDateTime.now());
        slaRecordRepository.save(slaRecord);
    }
}
