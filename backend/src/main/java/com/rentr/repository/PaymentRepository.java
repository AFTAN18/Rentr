package com.rentr.repository;

import com.rentr.model.Payment;
import com.rentr.model.PaymentStatus;
import com.rentr.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByInvoice(Invoice invoice);
    List<Payment> findByStatus(PaymentStatus status);
}
