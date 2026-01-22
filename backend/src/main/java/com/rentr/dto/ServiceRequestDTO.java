package com.rentr.dto;

import com.rentr.model.Priority;
import com.rentr.model.RequestStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ServiceRequestDTO {
    private Long id;
    private String title;
    private String description;
    private String requesterName;
    private Long requesterId;
    private String location;
    private RequestStatus status;
    private Priority priority;
    private LocalDateTime createdAt;
    private LocalDateTime slaDeadline;
    private Long assignedContractorId;
    private String assignedContractorName;
}
