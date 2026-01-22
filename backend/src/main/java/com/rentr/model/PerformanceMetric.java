package com.rentr.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "performance_metrics", indexes = {
    @Index(name = "idx_metric_contractor", columnList = "contractor_id"),
    @Index(name = "idx_metric_date", columnList = "metric_date")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PerformanceMetric {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "contractor_id", nullable = false)
    private Contractor contractor;
    
    @Column(name = "metric_date", nullable = false)
    private LocalDate metricDate;
    
    @Column(name = "jobs_completed")
    private Integer jobsCompleted = 0;
    
    @Column(name = "jobs_on_time")
    private Integer jobsOnTime = 0;
    
    @Column(name = "sla_compliance_rate", precision = 5, scale = 2)
    private BigDecimal slaComplianceRate = BigDecimal.ZERO;
    
    @Column(name = "average_completion_time_hours", precision = 5, scale = 2)
    private BigDecimal averageCompletionTimeHours = BigDecimal.ZERO;
    
    @Column(name = "total_revenue", precision = 10, scale = 2)
    private BigDecimal totalRevenue = BigDecimal.ZERO;
    
    @Column(name = "customer_rating", precision = 3, scale = 2)
    private BigDecimal customerRating = BigDecimal.ZERO;
    
    @Column(name = "created_at", nullable = false, updatable = false)
    private java.time.LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = java.time.LocalDateTime.now();
    }
}
