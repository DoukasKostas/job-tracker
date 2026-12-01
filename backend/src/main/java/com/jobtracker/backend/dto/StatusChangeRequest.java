package com.jobtracker.backend.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

/**
 * Used both to add a history entry and to edit one.
 * When editing, a null {@code toStatusId} keeps the entry's current status.
 */
public record StatusChangeRequest(Long toStatusId, @NotNull LocalDate changedAt) {}
