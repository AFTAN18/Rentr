package com.rentr.repository;

import com.rentr.model.Invoice;
import com.rentr.model.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);
    Optional<Invoice> findByJobId(Long jobId);
    List<Invoice> findByStatus(InvoiceStatus status);
    
    @Query("SELECT inv FROM Invoice inv WHERE inv.status = 'PENDING' AND inv.dueDate < :now")
    List<Invoice> findOverdueInvoices(LocalDateTime now);
}
