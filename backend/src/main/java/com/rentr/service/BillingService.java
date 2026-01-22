package com.rentr.service;

import com.rentr.dto.InvoiceDTO;
import com.rentr.model.*;
import com.rentr.repository.InvoiceRepository;
import com.rentr.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Module 2: Billing Service
 * Auto-generates invoices on job completion
 */
@Service
public class BillingService {
    
    @Autowired
    private InvoiceRepository invoiceRepository;
    
    @Autowired
    private JobRepository jobRepository;
    
    private static final BigDecimal HOURLY_RATE = new BigDecimal("75.00");
    private static final BigDecimal TAX_RATE = new BigDecimal("0.10"); // 10% tax
    
    /**
     * Auto-generate invoice when job is completed
     */
    @Transactional
    public Invoice generateInvoiceForJob(Long jobId) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new RuntimeException("Job not found"));
        
        if (job.getStatus() != JobStatus.COMPLETED) {
            throw new IllegalStateException("Invoice can only be generated for completed jobs");
        }
        
        // Check if invoice already exists
        if (invoiceRepository.findByJobId(jobId).isPresent()) {
            throw new IllegalStateException("Invoice already exists for this job");
        }
        
        Invoice invoice = new Invoice();
        invoice.setInvoiceNumber(generateInvoiceNumber());
        invoice.setJob(job);
        
        // Calculate amount based on actual hours or estimated hours
        Integer hours = job.getActualHours() != null ? job.getActualHours() : 
                       (job.getEstimatedHours() != null ? job.getEstimatedHours() : 1);
        
        BigDecimal baseAmount = HOURLY_RATE.multiply(new BigDecimal(hours));
        BigDecimal taxAmount = baseAmount.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = baseAmount.add(taxAmount);
        
        invoice.setAmount(totalAmount);
        invoice.setTaxAmount(taxAmount);
        invoice.setStatus(InvoiceStatus.PENDING);
        invoice.setDateIssued(LocalDateTime.now());
        invoice.setDueDate(LocalDateTime.now().plusDays(30)); // 30 days payment terms
        
        return invoiceRepository.save(invoice);
    }
    
    private String generateInvoiceNumber() {
        String prefix = "INV";
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        return prefix + "-" + timestamp;
    }
    
    /**
     * Rule-based billing validation
     */
    public BillingValidationResult validateInvoice(Long invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
            .orElseThrow(() -> new RuntimeException("Invoice not found"));
        
        BillingValidationResult result = new BillingValidationResult();
        result.setInvoiceId(invoiceId);
        result.setValid(true);
        result.setErrors(new java.util.ArrayList<>());
        result.setWarnings(new java.util.ArrayList<>());
        
        // Rule 1: Job must be completed
        if (invoice.getJob().getStatus() != JobStatus.COMPLETED) {
            result.setValid(false);
            result.getErrors().add("Job must be completed before invoicing");
        }
        
        // Rule 2: Amount must be positive
        if (invoice.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            result.setValid(false);
            result.getErrors().add("Invoice amount must be greater than zero");
        }
        
        // Rule 3: Tax calculation validation
        BigDecimal expectedTax = invoice.getAmount()
            .divide(BigDecimal.ONE.add(TAX_RATE), 2, RoundingMode.HALF_UP)
            .multiply(TAX_RATE);
        
        if (invoice.getTaxAmount().subtract(expectedTax).abs().compareTo(new BigDecimal("0.01")) > 0) {
            result.getWarnings().add("Tax amount may be incorrect");
        }
        
        // Rule 4: Due date must be after issue date
        if (invoice.getDueDate().isBefore(invoice.getDateIssued())) {
            result.setValid(false);
            result.getErrors().add("Due date must be after issue date");
        }
        
        // Rule 5: Check for overdue
        if (invoice.getStatus() == InvoiceStatus.PENDING && 
            invoice.getDueDate().isBefore(LocalDateTime.now())) {
            invoice.setStatus(InvoiceStatus.OVERDUE);
            invoiceRepository.save(invoice);
            result.getWarnings().add("Invoice is overdue");
        }
        
        return result;
    }
    
    public List<InvoiceDTO> getAllInvoices() {
        return invoiceRepository.findAll().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public InvoiceDTO getInvoiceById(Long invoiceId) {
        return invoiceRepository.findById(invoiceId)
            .map(this::convertToDTO)
            .orElseThrow(() -> new RuntimeException("Invoice not found"));
    }
    
    /**
     * Scheduled task to mark overdue invoices
     */
    @Scheduled(fixedRate = 3600000) // Every hour
    @Transactional
    public void updateOverdueInvoices() {
        List<Invoice> overdueInvoices = invoiceRepository.findOverdueInvoices(LocalDateTime.now());
        for (Invoice invoice : overdueInvoices) {
            if (invoice.getStatus() == InvoiceStatus.PENDING) {
                invoice.setStatus(InvoiceStatus.OVERDUE);
                invoiceRepository.save(invoice);
            }
        }
    }
    
    private InvoiceDTO convertToDTO(Invoice invoice) {
        InvoiceDTO dto = new InvoiceDTO();
        dto.setId(invoice.getId());
        dto.setInvoiceNumber(invoice.getInvoiceNumber());
        dto.setJobId(invoice.getJob().getId());
        dto.setAmount(invoice.getAmount());
        dto.setStatus(invoice.getStatus());
        dto.setDateIssued(invoice.getDateIssued());
        dto.setDueDate(invoice.getDueDate());
        dto.setPaidDate(invoice.getPaidDate());
        dto.setTaxAmount(invoice.getTaxAmount());
        dto.setDiscountAmount(invoice.getDiscountAmount());
        dto.setNotes(invoice.getNotes());
        return dto;
    }
    
    public static class BillingValidationResult {
        private Long invoiceId;
        private boolean valid;
        private List<String> errors;
        private List<String> warnings;
        
        // Getters and setters
        public Long getInvoiceId() { return invoiceId; }
        public void setInvoiceId(Long invoiceId) { this.invoiceId = invoiceId; }
        public boolean isValid() { return valid; }
        public void setValid(boolean valid) { this.valid = valid; }
        public List<String> getErrors() { return errors; }
        public void setErrors(List<String> errors) { this.errors = errors; }
        public List<String> getWarnings() { return warnings; }
        public void setWarnings(List<String> warnings) { this.warnings = warnings; }
    }
}
