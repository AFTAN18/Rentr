package com.rentr.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class AnalyticsDTO {
    private BigDecimal slaComplianceRate;
    private Double averageJobCompletionTimeHours;
    private List<ContractorPerformanceDTO> contractorRankings;
    private RevenueTrendDTO revenueTrends;
    private InvoiceSummaryDTO invoiceSummary;
    private Map<String, Long> statusDistribution;
}

@Data
class ContractorPerformanceDTO {
    private Long contractorId;
    private String contractorName;
    private Integer jobsCompleted;
    private BigDecimal slaComplianceRate;
    private BigDecimal averageRating;
    private Integer rank;
}

@Data
class RevenueTrendDTO {
    private List<MonthlyRevenueDTO> monthlyData;
    private BigDecimal totalRevenue;
    private BigDecimal averageMonthlyRevenue;
}

@Data
class MonthlyRevenueDTO {
    private String month;
    private BigDecimal revenue;
}

@Data
class InvoiceSummaryDTO {
    private Long totalInvoices;
    private Long paidInvoices;
    private Long pendingInvoices;
    private Long overdueInvoices;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private BigDecimal pendingAmount;
}
