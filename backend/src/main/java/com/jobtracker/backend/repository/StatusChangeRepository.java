package com.jobtracker.backend.repository;

import com.jobtracker.backend.model.StatusChange;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StatusChangeRepository extends JpaRepository<StatusChange, Long> {
    List<StatusChange> findByApplicationIdOrderByChangedAtAscIdAsc(Long applicationId);
    List<StatusChange> findAllByOrderByChangedAtAscIdAsc();
    boolean existsByApplicationId(Long applicationId);
    void deleteByApplicationId(Long applicationId);
}
