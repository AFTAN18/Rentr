package com.rentr.repository;

import com.rentr.model.ServiceRequest;
import com.rentr.model.RequestStatus;
import com.rentr.model.Priority;
import com.rentr.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {
    List<ServiceRequest> findByRequester(User requester);
    List<ServiceRequest> findByStatus(RequestStatus status);
    List<ServiceRequest> findByPriority(Priority priority);
    List<ServiceRequest> findByStatusAndPriority(RequestStatus status, Priority priority);
    
    @Query("SELECT sr FROM ServiceRequest sr WHERE sr.status = 'PENDING' ORDER BY " +
           "CASE sr.priority WHEN 'CRITICAL' THEN 1 WHEN 'HIGH' THEN 2 WHEN 'MEDIUM' THEN 3 ELSE 4 END, " +
           "sr.createdAt ASC")
    List<ServiceRequest> findPendingRequestsOrderedByPriority();
}
