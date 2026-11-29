package com.jobtracker.backend.controller;

import com.jobtracker.backend.dto.InterviewRequest;
import com.jobtracker.backend.model.Application;
import com.jobtracker.backend.model.Interview;
import com.jobtracker.backend.repository.ApplicationRepository;
import com.jobtracker.backend.repository.InterviewRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class InterviewController {

    private final InterviewRepository interviews;
    private final ApplicationRepository applications;

    public InterviewController(InterviewRepository interviews, ApplicationRepository applications) {
        this.interviews = interviews;
        this.applications = applications;
    }

    @GetMapping("/applications/{applicationId}/interviews")
    public List<Interview> forApplication(@PathVariable Long applicationId) {
        return interviews.findByApplicationIdOrderByInterviewDateAsc(applicationId);
    }

    @PostMapping("/applications/{applicationId}/interviews")
    @ResponseStatus(HttpStatus.CREATED)
    public Interview create(@PathVariable Long applicationId,
                            @Valid @RequestBody InterviewRequest req) {
        Application app = applications.findById(applicationId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        Interview i = new Interview();
        i.setApplication(app);
        return interviews.save(apply(i, req));
    }

    @PutMapping("/interviews/{id}")
    public Interview update(@PathVariable Long id, @Valid @RequestBody InterviewRequest req) {
        Interview i = interviews.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return interviews.save(apply(i, req));
    }

    @DeleteMapping("/interviews/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        interviews.deleteById(id);
    }

    private Interview apply(Interview i, InterviewRequest req) {
        i.setInterviewDate(req.interviewDate());
        i.setType(req.type());
        i.setNextSteps(req.nextSteps());
        i.setGeneralInfo(req.generalInfo());
        return i;
    }
}