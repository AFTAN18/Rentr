package com.rentr.dto;

import com.rentr.model.ContractorStatus;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ContractorDTO {
    private Long id;
    private String name;
    private String email;
    private String specialty;
    private BigDecimal rating;
    private ContractorStatus status;
    private Integer completedJobs;
    private BigDecimal totalEarnings;
    private String phoneNumber;
}
