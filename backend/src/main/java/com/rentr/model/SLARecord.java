package com.rentr.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "sla_records", indexes = {
    @Index(name = "idx_sla_job", columnList = "job_id"),
    @Index(name = "idx_sla_status", columnList = "status"),
    @Index(name = "idx_sla_deadline", columnList = "deadline")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SLARecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne
    @JoinColumn(name = "job_id", nullable = false, unique = true)
    private Job job;
    
    @Column(nullable = false)
    private LocalDateTime deadline;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SLAStatus status = SLAStatus.ACTIVE;
    
    @Column(name = "target_hours")
    private Integer targetHours;
    
    @Column(name = "breached_at")
    private LocalDateTime breachedAt;
    
    @Column(name = "completed_at")
    private LocalDateTime completedAt;
    
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
