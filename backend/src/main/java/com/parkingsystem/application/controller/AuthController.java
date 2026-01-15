package com.parkingsystem.application.controller;

import com.parkingsystem.application.dto.LoginRequest;
import com.parkingsystem.application.dto.LoginResponse;
import com.parkingsystem.application.service.AuthService;
import com.parkingsystem.domain.entity.User;
import com.parkingsystem.domain.entity.UserRole;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    private AuthService authService;
    
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser(Authentication authentication) {
        User user = authService.getCurrentUser(authentication.getName());
        return ResponseEntity.ok(user);
    }
    
    @PostMapping("/register")
    public ResponseEntity<User> register(@RequestBody RegisterRequest request) {
        User user = authService.register(
            request.getUsername(),
            request.getPassword(),
            request.getName(),
            UserRole.valueOf(request.getRole().toUpperCase())
        );
        return ResponseEntity.ok(user);
    }
    
    public static class RegisterRequest {
        private String username;
        private String password;
        private String name;
        private String role;
        
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }
}


