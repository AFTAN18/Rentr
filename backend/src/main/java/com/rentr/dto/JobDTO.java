package com.rentr.dto;

import com.rentr.model.JobStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class JobDTO {
    private Long id;
    private Long serviceRequestId;
    private String serviceRequestTitle;
    private Long contractorId;
    private String contractorName;
    private JobStatus status;
    private LocalDateTime assignedAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Integer estimatedHours;
    private Integer actualHours;
    private String notes;
    private LocalDateTime slaDeadline;
    private Long slaRecordId;
}
