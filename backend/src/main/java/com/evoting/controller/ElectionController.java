package com.evoting.controller;

import com.evoting.dto.ElectionStatsDTO;
import com.evoting.model.Election;
import com.evoting.service.AuthService;
import com.evoting.service.ElectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/elections")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class ElectionController {
    
    @Autowired
    private ElectionService electionService;
    
    @Autowired
    private AuthService authService;
    
    @GetMapping
    public ResponseEntity<List<Election>> getAllElections() {
        return ResponseEntity.ok(electionService.getAllElections());
    }
    
    @GetMapping("/active")
    public ResponseEntity<List<Election>> getActiveElections() {
        return ResponseEntity.ok(electionService.getActiveElections());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Election> getElectionById(@PathVariable Long id) {
        return ResponseEntity.ok(electionService.getElectionById(id));
    }
    
    @GetMapping("/{id}/stats")
    public ResponseEntity<ElectionStatsDTO> getElectionStats(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token) {
        try {
            var user = authService.getUserFromToken(token.replace("Bearer ", ""));
            return ResponseEntity.ok(electionService.getElectionStats(id, user.getId()));
        } catch (Exception e) {
            return ResponseEntity.status(401).build();
        }
    }
    
    @PostMapping
    public ResponseEntity<Election> createElection(
            @RequestBody Election election,
            @RequestHeader("Authorization") String token) {
        try {
            var user = authService.getUserFromToken(token.replace("Bearer ", ""));
            if (!"ADMIN".equals(user.getRole())) {
                return ResponseEntity.status(403).build();
            }
            election.setCreatedBy(user.getId());
            return ResponseEntity.ok(electionService.createElection(election));
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Election> updateElection(
            @PathVariable Long id,
            @RequestBody Election election,
            @RequestHeader("Authorization") String token) {
        try {
            var user = authService.getUserFromToken(token.replace("Bearer ", ""));
            if (!"ADMIN".equals(user.getRole())) {
                return ResponseEntity.status(403).build();
            }
            return ResponseEntity.ok(electionService.updateElection(id, election));
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteElection(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token) {
        try {
            var user = authService.getUserFromToken(token.replace("Bearer ", ""));
            if (!"ADMIN".equals(user.getRole())) {
                return ResponseEntity.status(403).build();
            }
            electionService.deleteElection(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}