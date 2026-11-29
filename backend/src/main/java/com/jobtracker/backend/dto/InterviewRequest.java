package com.jobtracker.backend.dto;

import com.jobtracker.backend.model.InterviewType;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record InterviewRequest(
    @NotNull LocalDateTime interviewDate,
    @NotNull InterviewType type,
    String nextSteps,
    String generalInfo
) {}