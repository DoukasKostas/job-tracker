package com.jobtracker.backend.model;

/** Where the application / job posting came from. */
public enum Source {
    LINKEDIN("LinkedIn"),
    COMPANY_SITE("Company website"),
    REFERRAL("Referral"),
    RECRUITER("Recruiter"),
    JOB_BOARD("Job board"),
    OTHER("Other");

    private final String label;

    Source(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
