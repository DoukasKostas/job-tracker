package com.jobtracker.backend.dto;

import com.jobtracker.backend.model.Source;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ApplicationRequest(
    @NotNull Long appliedCompanyId,
    Long endClientId,
    @NotBlank String position,
    String jobUrl,
    BigDecimal salaryMin,
    BigDecimal salaryMax,
    @NotNull Long statusId,
    LocalDate appliedDate,
    String generalNotes,
    Source source,
    LocalDate statusChangedAt // optional: date of the status change (defaults to today)
) {}
