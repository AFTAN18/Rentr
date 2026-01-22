package com.rentr.dto;

import com.rentr.model.InvoiceStatus;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class InvoiceDTO {
    private Long id;
    private String invoiceNumber;
    private Long jobId;
    private BigDecimal amount;
    private InvoiceStatus status;
    private LocalDateTime dateIssued;
    private LocalDateTime dueDate;
    private LocalDateTime paidDate;
    private BigDecimal taxAmount;
    private BigDecimal discountAmount;
    private String notes;
}
