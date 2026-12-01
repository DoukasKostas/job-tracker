package com.jobtracker.backend;

import com.jobtracker.backend.model.Application;
import com.jobtracker.backend.model.Status;
import com.jobtracker.backend.model.StatusChange;
import com.jobtracker.backend.repository.ApplicationRepository;
import com.jobtracker.backend.repository.StatusChangeRepository;
import com.jobtracker.backend.repository.StatusRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final StatusRepository statusRepository;
    private final ApplicationRepository applicationRepository;
    private final StatusChangeRepository statusChangeRepository;

    public DataSeeder(StatusRepository statusRepository,
                      ApplicationRepository applicationRepository,
                      StatusChangeRepository statusChangeRepository) {
        this.statusRepository = statusRepository;
        this.applicationRepository = applicationRepository;
        this.statusChangeRepository = statusChangeRepository;
    }

    @Override
    public void run(String... args) {
        List<String> defaults = List.of(
            "Applied", "HR Call", "Technical", "Offer", "Rejected", "Ghosted"
        );
        for (String name : defaults) {
            if (!statusRepository.existsByName(name)) {
                Status s = new Status();
                s.setName(name);
                statusRepository.save(s);
            }
        }
        backfillStatusHistory();
    }

    /**
     * Applications created before the status_change table existed have no history.
     * Give each one a minimal history so the stats page works for them:
     *   (none) -> Applied            on the applied date
     *   Applied -> <current status>  on the applied date (only if it is not "Applied")
     * The exact dates of older transitions are unknown; they can be edited in the UI.
     */
    private void backfillStatusHistory() {
        Status applied = statusRepository.findByName("Applied").orElse(null);
        if (applied == null) return;

        for (Application app : applicationRepository.findAll()) {
            if (statusChangeRepository.existsByApplicationId(app.getId())) continue;

            LocalDate date = app.getAppliedDate() != null ? app.getAppliedDate() : LocalDate.now();
            statusChangeRepository.save(change(app, null, applied, date));
            if (!applied.getId().equals(app.getStatus().getId())) {
                statusChangeRepository.save(change(app, applied, app.getStatus(), date));
            }
        }
    }

    private StatusChange change(Application app, Status from, Status to, LocalDate date) {
        StatusChange c = new StatusChange();
        c.setApplication(app);
        c.setFromStatus(from);
        c.setToStatus(to);
        c.setChangedAt(date);
        return c;
    }
}