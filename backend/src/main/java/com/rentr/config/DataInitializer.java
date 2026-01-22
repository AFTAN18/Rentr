package com.rentr.config;

import com.rentr.model.*;
import com.rentr.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ContractorRepository contractorRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            initializeData();
        }
    }
    
    private void initializeData() {
        // Create Admin user
        User admin = new User();
        admin.setEmail("admin@rentr.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setName("Alex Hamilton");
        admin.setRole(UserRole.ADMIN);
        admin.setIsActive(true);
        admin = userRepository.save(admin);
        
        // Create Manager user
        User manager = new User();
        manager.setEmail("manager@rentr.com");
        manager.setPassword(passwordEncoder.encode("manager123"));
        manager.setName("Sarah Manager");
        manager.setRole(UserRole.MANAGER);
        manager.setIsActive(true);
        manager = userRepository.save(manager);
        
        // Create Tenant user
        User tenant = new User();
        tenant.setEmail("tenant@rentr.com");
        tenant.setPassword(passwordEncoder.encode("tenant123"));
        tenant.setName("Sarah Tenant");
        tenant.setRole(UserRole.TENANT);
        tenant.setIsActive(true);
        tenant = userRepository.save(tenant);
        
        // Create Contractor users
        User contractor1 = new User();
        contractor1.setEmail("contractor1@rentr.com");
        contractor1.setPassword(passwordEncoder.encode("contractor123"));
        contractor1.setName("John Fixit");
        contractor1.setRole(UserRole.CONTRACTOR);
        contractor1.setIsActive(true);
        contractor1 = userRepository.save(contractor1);
        
        User contractor2 = new User();
        contractor2.setEmail("contractor2@rentr.com");
        contractor2.setPassword(passwordEncoder.encode("contractor123"));
        contractor2.setName("Mike Plumber");
        contractor2.setRole(UserRole.CONTRACTOR);
        contractor2.setIsActive(true);
        contractor2 = userRepository.save(contractor2);
        
        User contractor3 = new User();
        contractor3.setEmail("contractor3@rentr.com");
        contractor3.setPassword(passwordEncoder.encode("contractor123"));
        contractor3.setName("David Electrician");
        contractor3.setRole(UserRole.CONTRACTOR);
        contractor3.setIsActive(true);
        contractor3 = userRepository.save(contractor3);
        
        // Create Contractors
        Contractor c1 = new Contractor();
        c1.setUser(contractor1);
        c1.setSpecialty("General Maintenance");
        c1.setRating(new BigDecimal("4.8"));
        c1.setStatus(ContractorStatus.AVAILABLE);
        c1.setCompletedJobs(45);
        c1.setTotalEarnings(new BigDecimal("12500.00"));
        c1.setPhoneNumber("555-0101");
        contractorRepository.save(c1);
        
        Contractor c2 = new Contractor();
        c2.setUser(contractor2);
        c2.setSpecialty("Plumbing");
        c2.setRating(new BigDecimal("4.9"));
        c2.setStatus(ContractorStatus.AVAILABLE);
        c2.setCompletedJobs(62);
        c2.setTotalEarnings(new BigDecimal("18900.00"));
        c2.setPhoneNumber("555-0102");
        contractorRepository.save(c2);
        
        Contractor c3 = new Contractor();
        c3.setUser(contractor3);
        c3.setSpecialty("Electrical");
        c3.setRating(new BigDecimal("4.7"));
        c3.setStatus(ContractorStatus.AVAILABLE);
        c3.setCompletedJobs(38);
        c3.setTotalEarnings(new BigDecimal("9800.00"));
        c3.setPhoneNumber("555-0103");
        contractorRepository.save(c3);
    }
}
