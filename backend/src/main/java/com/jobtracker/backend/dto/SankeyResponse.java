package com.jobtracker.backend.dto;

import java.util.List;

public record SankeyResponse(List<Node> nodes, List<Link> links, int totalApplications, int noReplyDays) {

    /** kind: root | source | stage | rejected | no-reply | pending */
    public record Node(String id, String label, String kind) {}

    public record Link(String source, String target, long value) {}
}
