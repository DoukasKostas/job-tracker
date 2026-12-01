package com.jobtracker.backend.controller;

import com.jobtracker.backend.dto.ApplicationRequest;
import com.jobtracker.backend.model.Application;
import com.jobtracker.backend.model.Company;
import com.jobtracker.backend.model.Status;
import com.jobtracker.backend.model.StatusChange;
import com.jobtracker.backend.repository.ApplicationRepository;
import com.jobtracker.backend.repository.CompanyRepository;
import com.jobtracker.backend.repository.StatusChangeRepository;
import com.jobtracker.backend.repository.StatusRepository;
import com.jobtracker.backend.repository.InterviewRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "http://localhost:5173")
public class ApplicationController {

    private final ApplicationRepository applications;
    private final CompanyRepository companies;
    private final StatusRepository statuses;
    private final InterviewRepository interviews;
    private final StatusChangeRepository statusChanges;

    public ApplicationController(ApplicationRepository applications,
                                 CompanyRepository companies,
                                 StatusRepository statuses,
                                 InterviewRepository interviews,
                                 StatusChangeRepository statusChanges) {
        this.applications = applications;
        this.companies = companies;
        this.statuses = statuses;
        this.interviews = interviews;
        this.statusChanges = statusChanges;
    }

    @GetMapping
    public List<Application> all() {
        return applications.findAll();
    }

    @GetMapping("/{id}")
    public Application one(@PathVariable Long id) {
        return applications.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/{id}/status-changes")
    public List<StatusChange> history(@PathVariable Long id) {
        one(id); // 404 if the application does not exist
        return statusChanges.findByApplicationIdOrderByChangedAtAscIdAsc(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Application create(@Valid @RequestBody ApplicationRequest req) {
        Application saved = applications.save(apply(new Application(), req));
        // First history entry: the application "enters" its starting status.
        LocalDate date = req.statusChangedAt() != null ? req.statusChangedAt()
            : saved.getAppliedDate() != null ? saved.getAppliedDate() : LocalDate.now();
        logChange(saved, null, saved.getStatus(), date);
        return saved;
    }

    @PutMapping("/{id}")
    @Transactional
    public Application update(@PathVariable Long id, @Valid @RequestBody ApplicationRequest req) {
        Application app = one(id);
        Status before = app.getStatus();
        Application saved = applications.save(apply(app, req));
        if (!before.getId().equals(saved.getStatus().getId())) {
            LocalDate date = req.statusChangedAt() != null ? req.statusChangedAt() : LocalDate.now();
            logChange(saved, before, saved.getStatus(), date);
        }
        return saved;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable Long id) {
        interviews.deleteByApplicationId(id);
        statusChanges.deleteByApplicationId(id);
        applications.deleteById(id);
    }

    private Application apply(Application a, ApplicationRequest req) {
        Company applied = companies.findById(req.appliedCompanyId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown appliedCompanyId"));
        Company endClient = req.endClientId() == null ? null :
            companies.findById(req.endClientId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown endClientId"));
        Status status = statuses.findById(req.statusId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown statusId"));

        a.setAppliedCompany(applied);
        a.setEndClient(endClient);
        a.setPosition(req.position());
        a.setJobUrl(req.jobUrl());
        a.setSalaryMin(req.salaryMin());
        a.setSalaryMax(req.salaryMax());
        a.setStatus(status);
        a.setAppliedDate(req.appliedDate());
        a.setGeneralNotes(req.generalNotes());
        a.setSource(req.source());
        return a;
    }

    private void logChange(Application app, Status from, Status to, LocalDate date) {
        StatusChange change = new StatusChange();
        change.setApplication(app);
        change.setFromStatus(from);
        change.setToStatus(to);
        change.setChangedAt(date);
        statusChanges.save(change);
    }
}