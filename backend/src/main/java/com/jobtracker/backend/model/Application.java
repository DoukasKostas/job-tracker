package com.jobtracker.backend.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Application {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Company appliedCompany;

    @ManyToOne
    private Company endClient; // προαιρετικό

    @Column(nullable = false)
    private String position;

    private String jobUrl;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;

    @ManyToOne(optional = false)
    private Status status;

    private LocalDate appliedDate;

    @Enumerated(EnumType.STRING)
    private Source source; // nullable: older applications have no source

    @Column(length = 4000)
    private String generalNotes;
}