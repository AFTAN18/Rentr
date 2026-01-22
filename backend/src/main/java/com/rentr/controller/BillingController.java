package com.rentr.controller;

import com.rentr.dto.InvoiceDTO;
import com.rentr.service.BillingService;
import com.rentr.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/billing")
@CrossOrigin(origins = "*")
public class BillingController {
    
    @Autowired
    private BillingService billingService;
    
    @Autowired
    private PaymentService paymentService;
    
    @GetMapping("/invoices")
    public ResponseEntity<List<InvoiceDTO>> getAllInvoices() {
        return ResponseEntity.ok(billingService.getAllInvoices());
    }
    
    @GetMapping("/invoices/{id}")
    public ResponseEntity<InvoiceDTO> getInvoiceById(@PathVariable Long id) {
        return ResponseEntity.ok(billingService.getInvoiceById(id));
    }
    
    @PostMapping("/invoices/generate/{jobId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<InvoiceDTO> generateInvoice(@PathVariable Long jobId) {
        return ResponseEntity.ok(billingService.getInvoiceById(
            billingService.generateInvoiceForJob(jobId).getId()));
    }
    
    @PostMapping("/invoices/{id}/validate")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<BillingService.BillingValidationResult> validateInvoice(@PathVariable Long id) {
        return ResponseEntity.ok(billingService.validateInvoice(id));
    }
    
    @PostMapping("/payments")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<?> recordPayment(@RequestBody Map<String, Object> request) {
        Long invoiceId = Long.parseLong(request.get("invoiceId").toString());
        BigDecimal amount = new BigDecimal(request.get("amount").toString());
        com.rentr.model.PaymentMethod method = com.rentr.model.PaymentMethod.valueOf(
            request.get("method").toString());
        String transactionId = request.get("transactionId") != null ? 
            request.get("transactionId").toString() : null;
        
        paymentService.recordPayment(invoiceId, amount, method, transactionId);
        return ResponseEntity.ok().build();
    }
}
