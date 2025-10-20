package com.evoting.service;

import com.evoting.dto.AuthResponse;
import com.evoting.dto.LoginRequest;
import com.evoting.dto.RegisterRequest;
import com.evoting.model.User;
import com.evoting.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        
        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole() != null ? request.getRole() : "VOTER");
        
        userRepository.save(user);
        
        return new AuthResponse(
            "dummy-token-" + user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getRole()
        );
    }
    
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));
        
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }
        
        return new AuthResponse(
            "dummy-token-" + user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getRole()
        );
    }
    
    public User getUserFromToken(String token) {
        String userIdStr = token.replace("dummy-token-", "");
        Long userId = Long.parseLong(userIdStr);
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}