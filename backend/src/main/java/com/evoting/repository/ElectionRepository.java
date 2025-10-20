// ElectionRepository.java
package com.evoting.repository;

import com.evoting.model.Election;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ElectionRepository extends JpaRepository<Election, Long> {
    List<Election> findByIsActive(Boolean isActive);
}