package com.rentr.service;

import com.rentr.dto.AnalyticsDTO;
import com.rentr.model.*;
import com.rentr.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Module 2: Analytics & Reporting Service
 * Implements KPI aggregation logic
 */
@Service
public class AnalyticsService {
    
    @Autowired
    private SLARecordRepository slaRecordRepository;
    
    @Autowired
    private JobRepository jobRepository;
    
    @Autowired
    private ContractorRepository contractorRepository;
    
    @Autowired
    private InvoiceRepository invoiceRepository;
    
    @Autowired
    private ServiceRequestRepository serviceRequestRepository;
    
    /**
     * Calculate SLA compliance rate
     */
    public BigDecimal calculateSLAComplianceRate() {
        List<SLARecord> allSLAs = slaRecordRepository.findAll();
        
        if (allSLAs.isEmpty()) {
            return BigDecimal.ZERO;
        }
        
        long completedOnTime = allSLAs.stream()
            .filter(sla -> sla.getStatus() == SLAStatus.COMPLETED && 
                          sla.getCompletedAt() != null &&
                          sla.getCompletedAt().isBefore(sla.getDeadline()))
            .count();
        
        long totalCompleted = allSLAs.stream()
            .filter(sla -> sla.getStatus() == SLAStatus.COMPLETED)
            .count();
        
        if (totalCompleted == 0) {
            return BigDecimal.ZERO;
        }
        
        return BigDecimal.valueOf(completedOnTime)
            .divide(BigDecimal.valueOf(totalCompleted), 4, RoundingMode.HALF_UP)
            .multiply(BigDecimal.valueOf(100))
            .setScale(2, RoundingMode.HALF_UP);
    }
    
    /**
     * Calculate average job completion time
     */
    public Double calculateAverageJobCompletionTime() {
        List<Job> completedJobs = jobRepository.findAll().stream()
            .filter(job -> job.getStatus() == JobStatus.COMPLETED &&
                          job.getStartedAt() != null &&
                          job.getCompletedAt() != null)
            .collect(Collectors.toList());
        
        if (completedJobs.isEmpty()) {
            return 0.0;
        }
        
        double totalHours = completedJobs.stream()
            .mapToDouble(job -> {
                long hours = java.time.Duration.between(
                    job.getStartedAt(),
                    job.getCompletedAt()
                ).toHours();
                return hours > 0 ? hours : (job.getActualHours() != null ? job.getActualHours() : 0);
            })
            .sum();
        
        return totalHours / completedJobs.size();
    }
    
    /**
     * Get contractor performance rankings
     * Uses sorting algorithm for ranking
     */
    public List<AnalyticsDTO.ContractorPerformanceDTO> getContractorRankings() {
        List<Contractor> contractors = contractorRepository.findAll();
        
        return contractors.stream()
            .map(contractor -> {
                AnalyticsDTO.ContractorPerformanceDTO dto = new AnalyticsDTO.ContractorPerformanceDTO();
                dto.setContractorId(contractor.getId());
                dto.setContractorName(contractor.getUser().getName());
                
                List<Job> contractorJobs = jobRepository.findByContractor(contractor);
                dto.setJobsCompleted(contractorJobs.stream()
                    .filter(j -> j.getStatus() == JobStatus.COMPLETED)
                    .collect(Collectors.toList())
                    .size());
                
                // Calculate SLA compliance for this contractor
                List<SLARecord> contractorSLAs = contractorJobs.stream()
                    .map(job -> slaRecordRepository.findByJobId(job.getId()))
                    .filter(Optional::isPresent)
                    .map(Optional::get)
                    .collect(Collectors.toList());
                
                long onTime = contractorSLAs.stream()
                    .filter(sla -> sla.getStatus() == SLAStatus.COMPLETED &&
                                  sla.getCompletedAt() != null &&
                                  sla.getCompletedAt().isBefore(sla.getDeadline()))
                    .count();
                
                long total = contractorSLAs.stream()
                    .filter(sla -> sla.getStatus() == SLAStatus.COMPLETED)
                    .count();
                
                BigDecimal complianceRate = total > 0 ?
                    BigDecimal.valueOf(onTime)
                        .divide(BigDecimal.valueOf(total), 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                        .setScale(2, RoundingMode.HALF_UP) :
                    BigDecimal.ZERO;
                
                dto.setSlaComplianceRate(complianceRate);
                dto.setAverageRating(contractor.getRating());
                
                return dto;
            })
            .sorted(Comparator
                .comparing((AnalyticsDTO.ContractorPerformanceDTO dto) -> dto.getSlaComplianceRate())
                .thenComparing((AnalyticsDTO.ContractorPerformanceDTO dto) -> dto.getJobsCompleted())
                .reversed()
            )
            .collect(Collectors.toList());
    }
    
    /**
     * Get revenue trends
     */
    public AnalyticsDTO.RevenueTrendDTO getRevenueTrends() {
        List<Invoice> paidInvoices = invoiceRepository.findByStatus(InvoiceStatus.PAID);
        
        Map<String, BigDecimal> monthlyRevenue = new HashMap<>();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        
        for (Invoice invoice : paidInvoices) {
            if (invoice.getPaidDate() != null) {
                String month = invoice.getPaidDate().format(DateTimeFormatter.ofPattern("yyyy-MM"));
                monthlyRevenue.merge(month, invoice.getAmount(), BigDecimal::add);
                totalRevenue = totalRevenue.add(invoice.getAmount());
            }
        }
        
        List<AnalyticsDTO.MonthlyRevenueDTO> monthlyData = monthlyRevenue.entrySet().stream()
            .sorted(Map.Entry.comparingByKey())
            .map(entry -> {
                AnalyticsDTO.MonthlyRevenueDTO dto = new AnalyticsDTO.MonthlyRevenueDTO();
                dto.setMonth(entry.getKey());
                dto.setRevenue(entry.getValue());
                return dto;
            })
            .collect(Collectors.toList());
        
        AnalyticsDTO.RevenueTrendDTO trendDTO = new AnalyticsDTO.RevenueTrendDTO();
        trendDTO.setMonthlyData(monthlyData);
        trendDTO.setTotalRevenue(totalRevenue);
        
        BigDecimal avgMonthly = monthlyData.isEmpty() ? BigDecimal.ZERO :
            totalRevenue.divide(BigDecimal.valueOf(monthlyData.size()), 2, RoundingMode.HALF_UP);
        trendDTO.setAverageMonthlyRevenue(avgMonthly);
        
        return trendDTO;
    }
    
    /**
     * Get invoice summary
     */
    public AnalyticsDTO.InvoiceSummaryDTO getInvoiceSummary() {
        List<Invoice> allInvoices = invoiceRepository.findAll();
        
        AnalyticsDTO.InvoiceSummaryDTO summary = new AnalyticsDTO.InvoiceSummaryDTO();
        summary.setTotalInvoices((long) allInvoices.size());
        summary.setPaidInvoices((long) allInvoices.stream()
            .filter(inv -> inv.getStatus() == InvoiceStatus.PAID)
            .count());
        summary.setPendingInvoices((long) allInvoices.stream()
            .filter(inv -> inv.getStatus() == InvoiceStatus.PENDING)
            .count());
        summary.setOverdueInvoices((long) allInvoices.stream()
            .filter(inv -> inv.getStatus() == InvoiceStatus.OVERDUE)
            .count());
        
        summary.setTotalAmount(allInvoices.stream()
            .map(Invoice::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add));
        
        summary.setPaidAmount(allInvoices.stream()
            .filter(inv -> inv.getStatus() == InvoiceStatus.PAID)
            .map(Invoice::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add));
        
        summary.setPendingAmount(allInvoices.stream()
            .filter(inv -> inv.getStatus() == InvoiceStatus.PENDING)
            .map(Invoice::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add));
        
        return summary;
    }
    
    /**
     * Get comprehensive analytics
     */
    public AnalyticsDTO getComprehensiveAnalytics() {
        AnalyticsDTO analytics = new AnalyticsDTO();
        analytics.setSlaComplianceRate(calculateSLAComplianceRate());
        analytics.setAverageJobCompletionTimeHours(calculateAverageJobCompletionTime());
        analytics.setContractorRankings(getContractorRankings());
        analytics.setRevenueTrends(getRevenueTrends());
        analytics.setInvoiceSummary(getInvoiceSummary());
        
        // Status distribution
        Map<String, Long> statusDist = new HashMap<>();
        serviceRequestRepository.findAll().forEach(req -> {
            statusDist.merge(req.getStatus().name(), 1L, Long::sum);
        });
        analytics.setStatusDistribution(statusDist);
        
        return analytics;
    }
}
