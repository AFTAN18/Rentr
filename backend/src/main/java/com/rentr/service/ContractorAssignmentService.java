package com.rentr.service;

import com.rentr.model.*;
import com.rentr.repository.ContractorRepository;
import com.rentr.repository.ServiceRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;
import java.util.stream.Collectors;

/**
 * Module 1: Priority-based contractor assignment using Priority Queue algorithm
 */
@Service
public class ContractorAssignmentService {
    
    @Autowired
    private ContractorRepository contractorRepository;
    
    @Autowired
    private ServiceRequestRepository serviceRequestRepository;
    
    /**
     * Priority Queue Algorithm for Contractor Assignment
     * Assigns contractors based on:
     * 1. Availability status
     * 2. Specialty match
     * 3. Rating (higher is better)
     * 4. Current workload (lower is better)
     * 5. Completion rate
     */
    public Contractor assignContractorToRequest(ServiceRequest request) {
        List<Contractor> availableContractors = contractorRepository
            .findByStatus(ContractorStatus.AVAILABLE);
        
        if (availableContractors.isEmpty()) {
            // Fallback: consider BUSY contractors if no available ones
            availableContractors = contractorRepository
                .findByStatus(ContractorStatus.BUSY);
        }
        
        // Priority Queue: Higher priority = better match
        PriorityQueue<ContractorScore> contractorQueue = new PriorityQueue<>(
            Comparator.comparing(ContractorScore::getScore).reversed()
        );
        
        for (Contractor contractor : availableContractors) {
            double score = calculateContractorScore(contractor, request);
            contractorQueue.offer(new ContractorScore(contractor, score));
        }
        
        if (contractorQueue.isEmpty()) {
            throw new RuntimeException("No available contractors found");
        }
        
        return contractorQueue.poll().getContractor();
    }
    
    /**
     * Scoring algorithm for contractor selection
     */
    private double calculateContractorScore(Contractor contractor, ServiceRequest request) {
        double score = 0.0;
        
        // Base score from rating (0-5 scale, normalized to 0-50 points)
        score += contractor.getRating().doubleValue() * 10;
        
        // Specialty match bonus (20 points)
        if (contractor.getSpecialty() != null && 
            request.getDescription().toLowerCase().contains(contractor.getSpecialty().toLowerCase())) {
            score += 20;
        }
        
        // Completion rate bonus (0-30 points based on completed jobs)
        int completedJobs = contractor.getCompletedJobs() != null ? contractor.getCompletedJobs() : 0;
        score += Math.min(completedJobs * 0.5, 30);
        
        // Availability bonus (10 points for AVAILABLE, 5 for BUSY)
        if (contractor.getStatus() == ContractorStatus.AVAILABLE) {
            score += 10;
        } else if (contractor.getStatus() == ContractorStatus.BUSY) {
            score += 5;
        }
        
        return score;
    }
    
    /**
     * Helper class for Priority Queue
     */
    private static class ContractorScore {
        private final Contractor contractor;
        private final double score;
        
        public ContractorScore(Contractor contractor, double score) {
            this.contractor = contractor;
            this.score = score;
        }
        
        public Contractor getContractor() {
            return contractor;
        }
        
        public double getScore() {
            return score;
        }
    }
    
    /**
     * Get top contractors ranked by performance
     * Uses sorting algorithm for ranking
     */
    public List<Contractor> getTopContractors(int limit) {
        List<Contractor> contractors = contractorRepository.findAllOrderedByRating();
        
        // Additional sorting by completed jobs and total earnings
        return contractors.stream()
            .sorted(Comparator
                .comparing((Contractor c) -> c.getRating())
                .thenComparing((Contractor c) -> c.getCompletedJobs() != null ? c.getCompletedJobs() : 0)
                .reversed()
            )
            .limit(limit)
            .collect(Collectors.toList());
    }
}
