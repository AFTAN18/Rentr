package com.rentr.controller;

import com.rentr.dto.ContractorDTO;
import com.rentr.model.Contractor;
import com.rentr.repository.ContractorRepository;
import com.rentr.service.ContractorAssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/contractors")
@CrossOrigin(origins = "*")
public class ContractorController {
    
    @Autowired
    private ContractorRepository contractorRepository;
    
    @Autowired
    private ContractorAssignmentService contractorAssignmentService;
    
    @GetMapping
    public ResponseEntity<List<ContractorDTO>> getAllContractors() {
        return ResponseEntity.ok(contractorRepository.findAll().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList()));
    }
    
    @GetMapping("/top")
    public ResponseEntity<List<ContractorDTO>> getTopContractors(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(contractorAssignmentService.getTopContractors(limit).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList()));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ContractorDTO> getContractorById(@PathVariable Long id) {
        Contractor contractor = contractorRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Contractor not found"));
        return ResponseEntity.ok(convertToDTO(contractor));
    }
    
    private ContractorDTO convertToDTO(Contractor contractor) {
        ContractorDTO dto = new ContractorDTO();
        dto.setId(contractor.getId());
        dto.setName(contractor.getUser().getName());
        dto.setEmail(contractor.getUser().getEmail());
        dto.setSpecialty(contractor.getSpecialty());
        dto.setRating(contractor.getRating());
        dto.setStatus(contractor.getStatus());
        dto.setCompletedJobs(contractor.getCompletedJobs());
        dto.setTotalEarnings(contractor.getTotalEarnings());
        dto.setPhoneNumber(contractor.getPhoneNumber());
        return dto;
    }
}
