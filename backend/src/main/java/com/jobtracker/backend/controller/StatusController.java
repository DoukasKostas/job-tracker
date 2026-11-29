package com.jobtracker.backend.controller;

import com.jobtracker.backend.model.Status;
import com.jobtracker.backend.repository.StatusRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/statuses")
@CrossOrigin(origins = "http://localhost:5173")
public class StatusController {

    private final StatusRepository repo;

    public StatusController(StatusRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Status> all() {
        return repo.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Status create(@RequestBody Status status) {
        status.setId(null);
        return repo.save(status);
    }
}