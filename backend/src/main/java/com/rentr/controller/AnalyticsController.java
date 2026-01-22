package com.rentr.controller;

import com.rentr.dto.AnalyticsDTO;
import com.rentr.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {
    
    @Autowired
    private AnalyticsService analyticsService;
    
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<AnalyticsDTO> getComprehensiveAnalytics() {
        return ResponseEntity.ok(analyticsService.getComprehensiveAnalytics());
    }
    
    @GetMapping("/sla-compliance")
    public ResponseEntity<Double> getSLAComplianceRate() {
        return ResponseEntity.ok(analyticsService.calculateSLAComplianceRate().doubleValue());
    }
    
    @GetMapping("/average-completion-time")
    public ResponseEntity<Double> getAverageCompletionTime() {
        return ResponseEntity.ok(analyticsService.calculateAverageJobCompletionTime());
    }
    
    @GetMapping("/contractor-rankings")
    public ResponseEntity<java.util.List<AnalyticsDTO.ContractorPerformanceDTO>> getContractorRankings() {
        return ResponseEntity.ok(analyticsService.getContractorRankings());
    }
    
    @GetMapping("/revenue-trends")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<AnalyticsDTO.RevenueTrendDTO> getRevenueTrends() {
        return ResponseEntity.ok(analyticsService.getRevenueTrends());
    }
    
    @GetMapping("/invoice-summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<AnalyticsDTO.InvoiceSummaryDTO> getInvoiceSummary() {
        return ResponseEntity.ok(analyticsService.getInvoiceSummary());
    }
}
