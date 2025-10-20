package com.evoting.controller;

import com.evoting.model.Candidate;
import com.evoting.service.AuthService;
import com.evoting.service.CandidateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/candidates")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class CandidateController {
    
    @Autowired
    private CandidateService candidateService;
    
    @Autowired
    private AuthService authService;
    
    @GetMapping
    public ResponseEntity<List<Candidate>> getAllCandidates() {
        return ResponseEntity.ok(candidateService.getAllCandidates());
    }
    
    @GetMapping("/election/{electionId}")
    public ResponseEntity<List<Candidate>> getCandidatesByElection(@PathVariable Long electionId) {
        return ResponseEntity.ok(candidateService.getCandidatesByElection(electionId));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Candidate> getCandidateById(@PathVariable Long id) {
        return ResponseEntity.ok(candidateService.getCandidateById(id));
    }
    
    @PostMapping
    public ResponseEntity<Candidate> createCandidate(
            @RequestBody Candidate candidate,
            @RequestHeader("Authorization") String token) {
        try {
            var user = authService.getUserFromToken(token.replace("Bearer ", ""));
            if (!"ADMIN".equals(user.getRole())) {
                return ResponseEntity.status(403).build();
            }
            return ResponseEntity.ok(candidateService.createCandidate(candidate));
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Candidate> updateCandidate(
            @PathVariable Long id,
            @RequestBody Candidate candidate,
            @RequestHeader("Authorization") String token) {
        try {
            var user = authService.getUserFromToken(token.replace("Bearer ", ""));
            if (!"ADMIN".equals(user.getRole())) {
                return ResponseEntity.status(403).build();
            }
            return ResponseEntity.ok(candidateService.updateCandidate(id, candidate));
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCandidate(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token) {
        try {
            var user = authService.getUserFromToken(token.replace("Bearer ", ""));
            if (!"ADMIN".equals(user.getRole())) {
                return ResponseEntity.status(403).build();
            }
            candidateService.deleteCandidate(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}