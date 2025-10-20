// ElectionStatsDTO.java
package com.evoting.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ElectionStatsDTO {
    private Long totalVotes;
    private Long totalCandidates;
    private Boolean hasVoted;
}