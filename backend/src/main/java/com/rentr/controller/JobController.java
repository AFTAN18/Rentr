package com.rentr.controller;

import com.rentr.dto.JobDTO;
import com.rentr.model.User;
import com.rentr.model.UserRole;
import com.rentr.repository.UserRepository;
import com.rentr.service.JobService;
import com.rentr.service.SLATrackingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/jobs")
@CrossOrigin(origins = "*")
public class JobController {
    
    @Autowired
    private JobService jobService;
    
    @Autowired
    private SLATrackingService slaTrackingService;
    
    @Autowired
    private UserRepository userRepository;
    
    @GetMapping
    public ResponseEntity<List<JobDTO>> getAllJobs(Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User user = userRepository.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<JobDTO> jobs;
        if (user.getRole() == UserRole.CONTRACTOR) {
            // Get contractor's jobs
            jobs = jobService.getJobsByContractor(user.getId());
        } else {
            jobs = jobService.getAllJobs();
        }
        
        return ResponseEntity.ok(jobs);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<JobDTO> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }
    
    @GetMapping("/{id}/sla")
    public ResponseEntity<Map<String, Object>> getSLAStatus(@PathVariable Long id) {
        Map<String, Object> validation = slaTrackingService.validateSLA(id);
        return ResponseEntity.ok(validation);
    }
    
    @PostMapping("/{id}/start")
    @PreAuthorize("hasAnyRole('CONTRACTOR', 'ADMIN', 'MANAGER')")
    public ResponseEntity<JobDTO> startJob(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.startJob(id));
    }
    
    @PostMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('CONTRACTOR', 'ADMIN', 'MANAGER')")
    public ResponseEntity<JobDTO> completeJob(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        Integer actualHours = request.get("actualHours") != null ? 
            Integer.parseInt(request.get("actualHours").toString()) : null;
        String notes = request.get("notes") != null ? request.get("notes").toString() : null;
        
        return ResponseEntity.ok(jobService.completeJob(id, actualHours, notes));
    }
}
