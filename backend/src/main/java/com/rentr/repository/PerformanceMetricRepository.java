package com.rentr.repository;

import com.rentr.model.PerformanceMetric;
import com.rentr.model.Contractor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface PerformanceMetricRepository extends JpaRepository<PerformanceMetric, Long> {
    List<PerformanceMetric> findByContractor(Contractor contractor);
    List<PerformanceMetric> findByContractorAndMetricDateBetween(Contractor contractor, LocalDate start, LocalDate end);
    
    @Query("SELECT pm FROM PerformanceMetric pm WHERE pm.metricDate >= :startDate ORDER BY pm.slaComplianceRate DESC")
    List<PerformanceMetric> findRecentMetricsOrderedByCompliance(LocalDate startDate);
}
