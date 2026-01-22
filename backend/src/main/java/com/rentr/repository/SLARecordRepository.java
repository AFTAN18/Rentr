package com.rentr.repository;

import com.rentr.model.SLARecord;
import com.rentr.model.SLAStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SLARecordRepository extends JpaRepository<SLARecord, Long> {
    Optional<SLARecord> findByJobId(Long jobId);
    List<SLARecord> findByStatus(SLAStatus status);
    
    @Query("SELECT sla FROM SLARecord sla WHERE sla.status = 'ACTIVE' AND sla.deadline < :now")
    List<SLARecord> findBreachedSLAs(LocalDateTime now);
    
    @Query("SELECT sla FROM SLARecord sla WHERE sla.status = 'ACTIVE' AND sla.deadline BETWEEN :now AND :future")
    List<SLARecord> findUpcomingDeadlines(LocalDateTime now, LocalDateTime future);
}
