package com.jobtracker.backend.repository;

import com.jobtracker.backend.model.Status;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StatusRepository extends JpaRepository<Status, Long> {
    boolean existsByName(String name);
}