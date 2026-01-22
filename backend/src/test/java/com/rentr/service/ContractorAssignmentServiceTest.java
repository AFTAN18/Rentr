package com.rentr.service;

import com.rentr.model.*;
import com.rentr.repository.ContractorRepository;
import com.rentr.repository.ServiceRequestRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ContractorAssignmentServiceTest {
    
    @Mock
    private ContractorRepository contractorRepository;
    
    @Mock
    private ServiceRequestRepository serviceRequestRepository;
    
    @InjectMocks
    private ContractorAssignmentService contractorAssignmentService;
    
    private ServiceRequest testRequest;
    private Contractor contractor1;
    private Contractor contractor2;
    
    @BeforeEach
    void setUp() {
        // Setup test data
        User user1 = new User();
        user1.setId(1L);
        user1.setName("John Fixit");
        user1.setEmail("contractor1@rentr.com");
        
        User user2 = new User();
        user2.setId(2L);
        user2.setName("Mike Plumber");
        user2.setEmail("contractor2@rentr.com");
        
        contractor1 = new Contractor();
        contractor1.setId(1L);
        contractor1.setUser(user1);
        contractor1.setSpecialty("General Maintenance");
        contractor1.setRating(new BigDecimal("4.8"));
        contractor1.setStatus(ContractorStatus.AVAILABLE);
        contractor1.setCompletedJobs(45);
        
        contractor2 = new Contractor();
        contractor2.setId(2L);
        contractor2.setUser(user2);
        contractor2.setSpecialty("Plumbing");
        contractor2.setRating(new BigDecimal("4.9"));
        contractor2.setStatus(ContractorStatus.AVAILABLE);
        contractor2.setCompletedJobs(62);
        
        User requester = new User();
        requester.setId(3L);
        requester.setName("Test Tenant");
        
        testRequest = new ServiceRequest();
        testRequest.setId(1L);
        testRequest.setTitle("Fix leaking pipe");
        testRequest.setDescription("Plumbing issue in bathroom");
        testRequest.setPriority(Priority.HIGH);
        testRequest.setRequester(requester);
    }
    
    @Test
    void testAssignContractorToRequest() {
        // Given
        List<Contractor> availableContractors = Arrays.asList(contractor1, contractor2);
        when(contractorRepository.findByStatus(ContractorStatus.AVAILABLE))
            .thenReturn(availableContractors);
        
        // When
        Contractor assigned = contractorAssignmentService.assignContractorToRequest(testRequest);
        
        // Then
        assertNotNull(assigned);
        assertTrue(assigned.getStatus() == ContractorStatus.AVAILABLE || 
                  assigned.getStatus() == ContractorStatus.BUSY);
    }
    
    @Test
    void testGetTopContractors() {
        // Given
        List<Contractor> contractors = Arrays.asList(contractor1, contractor2);
        when(contractorRepository.findAllOrderedByRating())
            .thenReturn(contractors);
        
        // When
        List<Contractor> topContractors = contractorAssignmentService.getTopContractors(10);
        
        // Then
        assertNotNull(topContractors);
        assertFalse(topContractors.isEmpty());
    }
}
