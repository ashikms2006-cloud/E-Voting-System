package com.evoting.service;

import com.evoting.model.Candidate;
import com.evoting.repository.CandidateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CandidateService {
    
    @Autowired
    private CandidateRepository candidateRepository;
    
    public List<Candidate> getAllCandidates() {
        return candidateRepository.findAll();
    }
    
    public List<Candidate> getCandidatesByElection(Long electionId) {
        return candidateRepository.findByElectionId(electionId);
    }
    
    public Candidate getCandidateById(Long id) {
        return candidateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Candidate not found"));
    }
    
    public Candidate createCandidate(Candidate candidate) {
        return candidateRepository.save(candidate);
    }
    
    public Candidate updateCandidate(Long id, Candidate candidate) {
        Candidate existing = getCandidateById(id);
        existing.setName(candidate.getName());
        existing.setParty(candidate.getParty());
        existing.setBio(candidate.getBio());
        existing.setImageUrl(candidate.getImageUrl());
        return candidateRepository.save(existing);
    }
    
    public void deleteCandidate(Long id) {
        candidateRepository.deleteById(id);
    }
    
    public void incrementVoteCount(Long candidateId) {
        Candidate candidate = getCandidateById(candidateId);
        candidate.setVoteCount(candidate.getVoteCount() + 1);
        candidateRepository.save(candidate);
    }
}