package com.jobtracker.backend.controller;

import com.jobtracker.backend.dto.StatusChangeRequest;
import com.jobtracker.backend.model.Application;
import com.jobtracker.backend.model.Status;
import com.jobtracker.backend.model.StatusChange;
import com.jobtracker.backend.repository.ApplicationRepository;
import com.jobtracker.backend.repository.StatusChangeRepository;
import com.jobtracker.backend.repository.StatusRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Add / edit / delete entries of an application's status history.
 *
 * After every change the history is re-sorted by date and made consistent:
 *  - each entry's "from" status is the "to" status of the entry before it,
 *  - the application's current status is the "to" status of its latest entry.
 * So adding a previous state (an earlier date) never changes the current status.
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class StatusChangeController {

    private final StatusChangeRepository changes;
    private final ApplicationRepository applications;
    private final StatusRepository statuses;

    public StatusChangeController(StatusChangeRepository changes,
                                  ApplicationRepository applications,
                                  StatusRepository statuses) {
        this.changes = changes;
        this.applications = applications;
        this.statuses = statuses;
    }

    @PostMapping("/applications/{applicationId}/status-changes")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public StatusChange add(@PathVariable Long applicationId, @Valid @RequestBody StatusChangeRequest req) {
        Application app = applications.findById(applicationId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (req.toStatusId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "toStatusId is required");
        }
        StatusChange change = new StatusChange();
        change.setApplication(app);
        change.setToStatus(findStatus(req.toStatusId()));
        change.setChangedAt(req.changedAt());
        StatusChange saved = changes.saveAndFlush(change);
        resync(app);
        return saved;
    }

    @PutMapping("/status-changes/{id}")
    @Transactional
    public StatusChange update(@PathVariable Long id, @Valid @RequestBody StatusChangeRequest req) {
        StatusChange change = find(id);
        if (req.toStatusId() != null) {
            change.setToStatus(findStatus(req.toStatusId()));
        }
        change.setChangedAt(req.changedAt());
        StatusChange saved = changes.saveAndFlush(change);
        resync(change.getApplication());
        return saved;
    }

    @DeleteMapping("/status-changes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable Long id) {
        StatusChange change = find(id);
        Application app = change.getApplication();
        if (changes.findByApplicationIdOrderByChangedAtAscIdAsc(app.getId()).size() <= 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "An application needs at least one status entry");
        }
        changes.delete(change);
        changes.flush();
        resync(app);
    }

    // ---- helpers ---------------------------------------------------------------------------

    private void resync(Application app) {
        List<StatusChange> history = changes.findByApplicationIdOrderByChangedAtAscIdAsc(app.getId());
        Status previous = null;
        for (StatusChange c : history) {
            c.setFromStatus(previous);
            previous = c.getToStatus();
        }
        changes.saveAll(history);
        if (previous != null) {
            app.setStatus(previous);
            applications.save(app);
        }
    }

    private StatusChange find(Long id) {
        return changes.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private Status findStatus(Long id) {
        return statuses.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown toStatusId"));
    }
}
