package com.rentr.repository;

import com.rentr.model.Job;
import com.rentr.model.JobStatus;
import com.rentr.model.Contractor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByContractor(Contractor contractor);
    List<Job> findByStatus(JobStatus status);
    List<Job> findByContractorAndStatus(Contractor contractor, JobStatus status);
    Optional<Job> findByServiceRequestId(Long serviceRequestId);
    
    @Query("SELECT j FROM Job j WHERE j.status IN ('ASSIGNED', 'IN_PROGRESS')")
    List<Job> findActiveJobs();
}
