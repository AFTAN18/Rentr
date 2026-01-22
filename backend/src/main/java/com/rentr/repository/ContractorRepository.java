package com.rentr.repository;

import com.rentr.model.Contractor;
import com.rentr.model.ContractorStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ContractorRepository extends JpaRepository<Contractor, Long> {
    Optional<Contractor> findByUserId(Long userId);
    List<Contractor> findByStatus(ContractorStatus status);
    List<Contractor> findBySpecialty(String specialty);
    List<Contractor> findByStatusAndSpecialty(ContractorStatus status, String specialty);
    
    @Query("SELECT c FROM Contractor c ORDER BY c.rating DESC, c.completedJobs DESC")
    List<Contractor> findAllOrderedByRating();
}
