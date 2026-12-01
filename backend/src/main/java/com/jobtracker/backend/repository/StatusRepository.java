package com.jobtracker.backend.repository;

import com.jobtracker.backend.model.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StatusRepository extends JpaRepository<Status, Long> {
    boolean existsByName(String name);
    Optional<Status> findByName(String name);
}