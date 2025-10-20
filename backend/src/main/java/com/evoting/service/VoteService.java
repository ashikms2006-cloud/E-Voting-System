package com.evoting.service;

import com.evoting.dto.VoteRequest;
import com.evoting.model.Vote;
import com.evoting.repository.VoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VoteService {
    
    @Autowired
    private VoteRepository voteRepository;
    
    @Autowired
    private CandidateService candidateService;
    
    @Transactional
    public Vote castVote(VoteRequest request, Long userId) {
        if (voteRepository.existsByUserIdAndElectionId(userId, request.getElectionId())) {
            throw new RuntimeException("You have already voted in this election");
        }
        
        Vote vote = new Vote();
        vote.setUserId(userId);
        vote.setElectionId(request.getElectionId());
        vote.setCandidateId(request.getCandidateId());
        
        Vote savedVote = voteRepository.save(vote);
        
        candidateService.incrementVoteCount(request.getCandidateId());
        
        return savedVote;
    }
    
    public Boolean hasUserVoted(Long userId, Long electionId) {
        return voteRepository.existsByUserIdAndElectionId(userId, electionId);
    }
}