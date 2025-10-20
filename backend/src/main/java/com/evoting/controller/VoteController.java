package com.evoting.controller;

import com.evoting.dto.ApiResponse;
import com.evoting.dto.VoteRequest;
import com.evoting.service.AuthService;
import com.evoting.service.VoteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/votes")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class VoteController {
    
    @Autowired
    private VoteService voteService;
    
    @Autowired
    private AuthService authService;
    
    @PostMapping
    public ResponseEntity<?> castVote(
            @RequestBody VoteRequest request,
            @RequestHeader("Authorization") String token) {
        try {
            var user = authService.getUserFromToken(token.replace("Bearer ", ""));
            voteService.castVote(request, user.getId());
            return ResponseEntity.ok(new ApiResponse(true, "Vote cast successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }
    
    @GetMapping("/check/{electionId}")
    public ResponseEntity<Boolean> checkIfVoted(
            @PathVariable Long electionId,
            @RequestHeader("Authorization") String token) {
        try {
            var user = authService.getUserFromToken(token.replace("Bearer ", ""));
            Boolean hasVoted = voteService.hasUserVoted(user.getId(), electionId);
            return ResponseEntity.ok(hasVoted);
        } catch (Exception e) {
            return ResponseEntity.status(401).build();
        }
    }
}