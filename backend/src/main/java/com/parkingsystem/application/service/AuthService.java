package com.parkingsystem.application.service;

import com.parkingsystem.application.dto.LoginRequest;
import com.parkingsystem.application.dto.LoginResponse;
import com.parkingsystem.domain.entity.User;
import com.parkingsystem.domain.entity.UserRole;
import com.parkingsystem.domain.repository.UserRepository;
import com.parkingsystem.infrastructure.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


@Service
public class AuthService {
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private JwtTokenProvider jwtTokenProvider;
    
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
        
        if (!user.getActive() || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid credentials");
        }
        
        String token = jwtTokenProvider.generateToken(user);
        return new LoginResponse(token, user);
    }
    
    public User getCurrentUser(String username) {
        return userRepository.findByUsername(username)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
    
    public User register(String username, String password, String name, UserRole role) {
        if (userRepository.existsByUsername(username)) {
            throw new IllegalArgumentException("Username already exists");
        }
        
        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setName(name);
        user.setRole(role);
        user.setActive(true);
        
        return userRepository.save(user);
    }
    
    public PasswordEncoder passwordEncoder() {
        return passwordEncoder;
    }
}

