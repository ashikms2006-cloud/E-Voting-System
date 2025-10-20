// VoteRepository.java
package com.evoting.repository;

import com.evoting.model.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Long> {
    Optional<Vote> findByUserIdAndElectionId(Long userId, Long electionId);
    Boolean existsByUserIdAndElectionId(Long userId, Long electionId);
    List<Vote> findByElectionId(Long electionId);
    Long countByElectionId(Long electionId);
}