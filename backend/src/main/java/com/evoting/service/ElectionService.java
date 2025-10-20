package com.evoting.service;

import com.evoting.dto.ElectionStatsDTO;
import com.evoting.model.Candidate;
import com.evoting.model.Election;
import com.evoting.repository.CandidateRepository;
import com.evoting.repository.ElectionRepository;
import com.evoting.repository.VoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ElectionService {
    
    @Autowired
    private ElectionRepository electionRepository;
    
    @Autowired
    private CandidateRepository candidateRepository;
    
    @Autowired
    private VoteRepository voteRepository;
    
    public List<Election> getAllElections() {
        return electionRepository.findAll();
    }
    
    public List<Election> getActiveElections() {
        return electionRepository.findByIsActive(true);
    }
    
    public Election getElectionById(Long id) {
        return electionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Election not found"));
    }
    
    public Election createElection(Election election) {
        return electionRepository.save(election);
    }
    
    public Election updateElection(Long id, Election election) {
        Election existing = getElectionById(id);
        existing.setTitle(election.getTitle());
        existing.setDescription(election.getDescription());
        existing.setStartDate(election.getStartDate());
        existing.setEndDate(election.getEndDate());
        existing.setIsActive(election.getIsActive());
        return electionRepository.save(existing);
    }
    
    public void deleteElection(Long id) {
        electionRepository.deleteById(id);
    }
    
    public ElectionStatsDTO getElectionStats(Long electionId, Long userId) {
        Long totalVotes = voteRepository.countByElectionId(electionId);
        List<Candidate> candidates = candidateRepository.findByElectionId(electionId);
        Boolean hasVoted = voteRepository.existsByUserIdAndElectionId(userId, electionId);
        return new ElectionStatsDTO(totalVotes, (long) candidates.size(), hasVoted);
    }
}