package au.edu.rmit.sept.webapp.models;

import java.time.LocalDateTime;

public record Report(
        Long eventID,
        Long reportedBy,
        String reason,
        LocalDateTime createdTime){}
