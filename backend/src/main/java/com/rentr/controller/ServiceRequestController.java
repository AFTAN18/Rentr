package com.rentr.controller;

import com.rentr.dto.ServiceRequestDTO;
import com.rentr.model.ServiceRequest;
import com.rentr.model.User;
import com.rentr.model.UserRole;
import com.rentr.repository.ServiceRequestRepository;
import com.rentr.repository.UserRepository;
import com.rentr.service.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/service-requests")
@CrossOrigin(origins = "*")
public class ServiceRequestController {
    
    @Autowired
    private ServiceRequestRepository serviceRequestRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private JobService jobService;
    
    @GetMapping
    public ResponseEntity<List<ServiceRequestDTO>> getAllRequests(Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User user = userRepository.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<ServiceRequest> requests;
        if (user.getRole() == UserRole.TENANT) {
            requests = serviceRequestRepository.findByRequester(user);
        } else {
            requests = serviceRequestRepository.findAll();
        }
        
        return ResponseEntity.ok(requests.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList()));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ServiceRequestDTO> getRequestById(@PathVariable Long id) {
        ServiceRequest request = serviceRequestRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Request not found"));
        return ResponseEntity.ok(convertToDTO(request));
    }
    
    @PostMapping
    @PreAuthorize("hasAnyRole('TENANT', 'ADMIN', 'MANAGER')")
    public ResponseEntity<ServiceRequestDTO> createRequest(
            @RequestBody ServiceRequestDTO requestDTO,
            Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User requester = userRepository.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        ServiceRequest request = new ServiceRequest();
        request.setTitle(requestDTO.getTitle());
        request.setDescription(requestDTO.getDescription());
        request.setLocation(requestDTO.getLocation());
        request.setPriority(requestDTO.getPriority() != null ? requestDTO.getPriority() : com.rentr.model.Priority.MEDIUM);
        request.setRequester(requester);
        request.setStatus(com.rentr.model.RequestStatus.PENDING);
        
        ServiceRequest saved = serviceRequestRepository.save(request);
        return ResponseEntity.ok(convertToDTO(saved));
    }
    
    @PostMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<?> assignContractor(@PathVariable Long id) {
        try {
            jobService.createJobFromRequest(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    private ServiceRequestDTO convertToDTO(ServiceRequest request) {
        ServiceRequestDTO dto = new ServiceRequestDTO();
        dto.setId(request.getId());
        dto.setTitle(request.getTitle());
        dto.setDescription(request.getDescription());
        dto.setRequesterName(request.getRequester().getName());
        dto.setRequesterId(request.getRequester().getId());
        dto.setLocation(request.getLocation());
        dto.setStatus(request.getStatus());
        dto.setPriority(request.getPriority());
        dto.setCreatedAt(request.getCreatedAt());
        return dto;
    }
}
