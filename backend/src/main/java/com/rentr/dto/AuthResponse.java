package com.rentr.dto;

import com.rentr.model.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String email;
    private String name;
    private UserRole role;
    private Long userId;
}
