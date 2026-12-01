package com.jobtracker.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

/**
 * One step in the life of an application: it moved from {@code fromStatus}
 * (null for the very first entry) to {@code toStatus} on {@code changedAt}.
 */
@Entity
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class StatusChange {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(optional = false)
    private Application application;

    @ManyToOne
    private Status fromStatus;

    @ManyToOne(optional = false)
    private Status toStatus;

    @Column(nullable = false)
    private LocalDate changedAt;
}
