package com.jobtracker.backend;

import com.jobtracker.backend.model.Status;
import com.jobtracker.backend.repository.StatusRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final StatusRepository statusRepository;

    public DataSeeder(StatusRepository statusRepository) {
        this.statusRepository = statusRepository;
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
    }
}