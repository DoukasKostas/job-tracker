package com.jobtracker.backend.controller;

import com.jobtracker.backend.dto.SankeyResponse;
import com.jobtracker.backend.dto.SankeyResponse.Link;
import com.jobtracker.backend.dto.SankeyResponse.Node;
import com.jobtracker.backend.model.Application;
import com.jobtracker.backend.model.Source;
import com.jobtracker.backend.model.StatusChange;
import com.jobtracker.backend.repository.ApplicationRepository;
import com.jobtracker.backend.repository.StatusChangeRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

/**
 * Builds the data behind the /stats Sankey chart:
 *
 *   Jobs applied to -> Source -> HR Call -> Technical -> Offer
 *                         \________\___________\_________-> Rejected / No reply
 *
 * The furthest stage an application ever reached is taken from its status history,
 * the outcome (Rejected / No reply) from its current status.
 */
@RestController
@RequestMapping("/api/stats")
@CrossOrigin(origins = "http://localhost:5173")
public class StatsController {

    /** Interview pipeline, in order. Matched by status name (case-insensitive). */
    private static final List<String> STAGES = List.of("HR Call", "Technical", "Offer");
    private static final String REJECTED = "Rejected";
    private static final String GHOSTED = "Ghosted";
    private static final String APPLIED = "Applied";

    private static final String ROOT_ID = "root";
    private static final String REJECTED_ID = "rejected";
    private static final String NO_REPLY_ID = "no-reply";
    private static final String PENDING_ID = "pending";

    private final ApplicationRepository applications;
    private final StatusChangeRepository statusChanges;

    public StatsController(ApplicationRepository applications, StatusChangeRepository statusChanges) {
        this.applications = applications;
        this.statusChanges = statusChanges;
    }

    @GetMapping("/sankey")
    @Transactional(readOnly = true)
    public SankeyResponse sankey(@RequestParam(defaultValue = "30") int noReplyDays) {
        Map<Long, List<StatusChange>> historyByApp = new HashMap<>();
        for (StatusChange c : statusChanges.findAllByOrderByChangedAtAscIdAsc()) {
            historyByApp.computeIfAbsent(c.getApplication().getId(), k -> new ArrayList<>()).add(c);
        }

        Map<String, Node> nodes = new LinkedHashMap<>();
        Map<String, Long> links = new LinkedHashMap<>(); // "from|to" -> count
        LocalDate today = LocalDate.now();

        List<Application> all = applications.findAll();
        for (Application app : all) {
            List<StatusChange> history = historyByApp.getOrDefault(app.getId(), List.of());

            // Furthest interview stage ever reached (-1 = never got past "Applied").
            int furthest = stageIndex(app.getStatus().getName());
            for (StatusChange c : history) {
                furthest = Math.max(furthest, stageIndex(c.getToStatus().getName()));
            }

            // Root -> Source
            nodes.putIfAbsent(ROOT_ID, new Node(ROOT_ID, "Jobs applied to", "root"));
            String sourceId = sourceId(app.getSource());
            nodes.putIfAbsent(sourceId, new Node(sourceId, sourceLabel(app.getSource()), "source"));
            addLink(links, ROOT_ID, sourceId);

            // Source -> stage -> stage ...
            String prev = sourceId;
            for (int i = 0; i <= furthest; i++) {
                String stageId = "stage:" + STAGES.get(i);
                nodes.putIfAbsent(stageId, new Node(stageId, STAGES.get(i), "stage"));
                addLink(links, prev, stageId);
                prev = stageId;
            }

            // Outcome, attached to the last node reached.
            String status = app.getStatus().getName();
            if (REJECTED.equalsIgnoreCase(status)) {
                nodes.putIfAbsent(REJECTED_ID, new Node(REJECTED_ID, "Rejected", "rejected"));
                addLink(links, prev, REJECTED_ID);
            } else if (GHOSTED.equalsIgnoreCase(status)
                    || (furthest < 0 && isStale(app, history, today, noReplyDays))) {
                nodes.putIfAbsent(NO_REPLY_ID, new Node(NO_REPLY_ID, "No reply", "no-reply"));
                addLink(links, prev, NO_REPLY_ID);
            } else if (furthest < 0) {
                nodes.putIfAbsent(PENDING_ID, new Node(PENDING_ID, "Pending", "pending"));
                addLink(links, prev, PENDING_ID);
            }
            // else: still in progress at a stage -> the flow simply ends at that stage.
        }

        List<Link> linkList = new ArrayList<>();
        links.forEach((key, count) -> {
            String[] parts = key.split("\\|", 2);
            linkList.add(new Link(parts[0], parts[1], count));
        });
        return new SankeyResponse(new ArrayList<>(nodes.values()), linkList, all.size(), noReplyDays);
    }

    // ---- helpers ---------------------------------------------------------------------------

    private static int stageIndex(String statusName) {
        for (int i = 0; i < STAGES.size(); i++) {
            if (STAGES.get(i).equalsIgnoreCase(statusName)) return i;
        }
        return -1;
    }

    private static void addLink(Map<String, Long> links, String from, String to) {
        links.merge(from + "|" + to, 1L, Long::sum);
    }

    private static String sourceId(Source s) {
        return "source:" + (s == null ? "UNKNOWN" : s.name());
    }

    private static String sourceLabel(Source s) {
        return s == null ? "Unknown" : s.getLabel();
    }

    /** Still "Applied" and nothing has happened for more than {@code days} days. */
    private static boolean isStale(Application app, List<StatusChange> history, LocalDate today, int days) {
        if (!APPLIED.equalsIgnoreCase(app.getStatus().getName())) return false;
        LocalDate lastActivity = history.isEmpty()
            ? app.getAppliedDate()
            : history.get(history.size() - 1).getChangedAt();
        if (lastActivity == null) return false;
        return lastActivity.plusDays(days).isBefore(today);
    }
}
